#!/usr/bin/env node
/**
 * Upload project screenshots to Cloudinary and save their URLs in MongoDB.
 *
 *   npm run images -- "<project name>" <image> [<image> ...] [--replace]
 *
 * <image> is a local file path or an http(s) URL (Cloudinary copies it over).
 * The URLs are appended to `images` on the matching `project-details`
 * document (matched like the site matches URLs: case, spaces and
 * punctuation ignored). The first image is the project's cover card.
 *
 *   --replace   overwrite the existing images instead of appending
 *
 * Needs MONGODB_URI, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and
 * CLOUDINARY_API_SECRET in .env.local. The site picks up changes within
 * a minute (its cache revalidates every 60 seconds).
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { basename, extname } from "node:path";
import mongoose from "mongoose";

const FOLDER = "portfolio/projects";

function fail(message) {
  console.error(`\n  ${message}\n`);
  process.exit(1);
}

// Same rules as src/lib/slug.ts, so "AI Chat" finds "ai-chat" and so on.
const slugify = (s) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const slugKey = (s) => slugify(s).replace(/-/g, "");

const args = process.argv.slice(2);
const replace = args.includes("--replace");
const [projectName, ...sources] = args.filter((a) => !a.startsWith("--"));

if (!projectName || sources.length === 0) {
  fail('Usage: npm run images -- "<project name>" <image> [<image> ...] [--replace]');
}

const env = (name) => process.env[name] || fail(`${name} is missing from .env.local.`);
const mongoUri = env("MONGODB_URI");
const cloud = env("CLOUDINARY_CLOUD_NAME");
const apiKey = env("CLOUDINARY_API_KEY");
const apiSecret = env("CLOUDINARY_API_SECRET");

/** Signed upload to Cloudinary's REST API (no SDK needed). */
async function upload(source, publicId) {
  const params = {
    folder: FOLDER,
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
    overwrite: "true",
  };
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  const signature = createHash("sha1").update(toSign + apiSecret).digest("hex");

  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", apiKey);
  form.append("signature", signature);

  if (/^https?:\/\//i.test(source)) {
    form.append("file", source);
  } else {
    const bytes = await readFile(source).catch(() => fail(`Cannot read file: ${source}`));
    form.append("file", new Blob([bytes]), basename(source));
  }

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body: form,
  });
  const body = await res.json();
  if (!res.ok) fail(`Cloudinary rejected ${source}: ${body?.error?.message ?? res.status}`);
  return body.secure_url;
}

await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });
try {
  const collection = mongoose.connection.db.collection("project-details");
  const key = slugKey(projectName);
  const docs = await collection.find({}, { projection: { name: 1, images: 1 } }).toArray();
  const doc = docs.find((d) => typeof d.name === "string" && slugKey(d.name) === key);

  if (!doc) {
    const projects = await mongoose.connection.db
      .collection("projects")
      .find({}, { projection: { name: 1 } })
      .toArray();
    const known = [...new Set([...docs, ...projects].map((d) => d.name).filter(Boolean))];
    fail(
      `No project named "${projectName}" in project-details.\n  Known names: ${known.join(", ") || "(none)"}`,
    );
  }

  const existing = Array.isArray(doc.images) ? doc.images : [];
  const start = replace ? 0 : existing.length;
  const slug = slugify(doc.name);

  const urls = [];
  for (const [i, source] of sources.entries()) {
    const stem = slugify(basename(source, extname(source))) || "image";
    const url = await upload(source, `${slug}/${String(start + i + 1).padStart(2, "0")}-${stem}`);
    console.log(`  uploaded  ${source}\n         -> ${url}`);
    urls.push(url);
  }

  const images = replace ? urls : [...existing, ...urls.filter((u) => !existing.includes(u))];
  await collection.updateOne({ _id: doc._id }, { $set: { images } });
  console.log(`\n  "${doc.name}" now has ${images.length} image(s). Live on the site within a minute.\n`);
} finally {
  await mongoose.disconnect();
}
