import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Model } from "mongoose";

import {
  connectToDatabase,
  DatabaseConfigError,
  DatabaseUnavailableError,
} from "./db-connect";
import { Feature as FeatureModel } from "./models/features";
import { ProjectDetails as ProjectDetailsModel } from "./models/project-details";
import { Project as ProjectModel } from "./models/projects";
import { normalizeCategory, rankFor, type CategoryId } from "./categories";
import { matchesSlug, slugify, slugKey } from "./slug";
import { site } from "./site";

/**
 * How long (seconds) database reads are cached before being refreshed.
 * Keep in step with `export const revalidate = 60` in the pages (those must
 * be literals, so they can't import this).
 */
const REVALIDATE_SECONDS = 60;

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type ProjectSummary = {
  id: string;
  name: string;
  slug: string;
  description: string;
  technologies: string[];
  categories: CategoryId[];
  type: string;
  priority: number;
  /** Playing-card rank derived from priority order: the top project is the Ace. */
  rank: string;
};

export type ProjectLinkKind = "live" | "source" | "paper" | "video" | "other";

export type ProjectLink = {
  label: string;
  url: string;
  kind: ProjectLinkKind;
};

export type ProjectDetail = ProjectSummary & {
  links: ProjectLink[];
  images: string[];
};

/** A project as dealt in the deck grid: its summary plus a cover screenshot. */
export type DeckProject = ProjectSummary & {
  /** The first screenshot from the project's details, if there is one. */
  cover: string | null;
};

export type ProjectRef = Pick<ProjectSummary, "name" | "slug">;

export type ProjectPageData = {
  project: ProjectDetail;
  previous: ProjectRef | null;
  next: ProjectRef | null;
};

export type FeatureCard = {
  id: string;
  title: string;
  description: string;
  href: string | null;
  external: boolean;
};

export type Settled<T> = { data: T; ok: boolean };

type RawDoc = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Raw loaders: one query per collection, cached across requests
// ---------------------------------------------------------------------------

async function readCollection(model: Model<unknown>, label: string): Promise<RawDoc[]> {
  await connectToDatabase();
  try {
    const docs = await model.find({}).maxTimeMS(5000).lean();
    // Plain JSON only: ObjectIds become strings, nothing class-based leaks out.
    return JSON.parse(JSON.stringify(docs)) as RawDoc[];
  } catch (error) {
    throw new DatabaseUnavailableError(`Failed to read ${label}.`, { cause: error });
  }
}

const loadRawProjects = unstable_cache(
  () => readCollection(ProjectModel as Model<unknown>, "projects"),
  ["portfolio:projects:v1"],
  { revalidate: REVALIDATE_SECONDS, tags: ["projects"] },
);

const loadRawProjectDetails = unstable_cache(
  () => readCollection(ProjectDetailsModel as Model<unknown>, "project details"),
  ["portfolio:project-details:v1"],
  { revalidate: REVALIDATE_SECONDS, tags: ["projects"] },
);

const loadRawFeatures = unstable_cache(
  () => readCollection(FeatureModel as Model<unknown>, "features"),
  ["portfolio:features:v1"],
  { revalidate: REVALIDATE_SECONDS, tags: ["features"] },
);

// ---------------------------------------------------------------------------
// Normalisation: never trust document shape coming from the database
// ---------------------------------------------------------------------------

function asString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function asStringArray(value: unknown): string[] {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  return [...new Set(items.map(asString).filter(Boolean))];
}

function asNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Allow http(s), mailto and same-site paths; reject javascript: and friends. */
function safeHref(value: unknown): string | null {
  const raw = asString(value);
  if (!raw) return null;
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;

  try {
    const url = new URL(raw);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    // "github.com/user/repo" without a protocol.
    return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(raw) ? `https://${raw}` : null;
  }
}

function safeImageUrl(value: unknown): string | null {
  const href = safeHref(value);
  return href && !href.startsWith("mailto:") ? href : null;
}

function linkKind(label: string, url: string): ProjectLinkKind {
  const haystack = `${label} ${url}`.toLowerCase();
  if (/github|gitlab|bitbucket|source|repo|code/.test(haystack)) return "source";
  if (/paper|arxiv|doi\.org|researchgate|publication|\.pdf/.test(haystack)) return "paper";
  if (/youtube|youtu\.be|vimeo|video/.test(haystack)) return "video";
  if (/live|demo|visit|website|site|play|preview|vercel|netlify|app/.test(haystack)) return "live";
  return "other";
}

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Link";
  }
}

function normalizeLinks(value: unknown): ProjectLink[] {
  const entries: Array<[string, unknown]> = [];

  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === "string") {
        entries.push(["", item]);
      } else if (item && typeof item === "object") {
        const obj = item as RawDoc;
        entries.push([
          asString(obj.title ?? obj.label ?? obj.name),
          obj.url ?? obj.href ?? obj.link,
        ]);
      }
    }
  } else if (value && typeof value === "object") {
    entries.push(...Object.entries(value as RawDoc));
  }

  const seen = new Set<string>();
  const links: ProjectLink[] = [];
  for (const [rawLabel, rawUrl] of entries) {
    const url = safeHref(rawUrl);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const label = asString(rawLabel) || hostLabel(url);
    links.push({ label, url, kind: linkKind(label, url) });
  }
  return links;
}

function toSummary(doc: RawDoc): Omit<ProjectSummary, "rank"> | null {
  const name = asString(doc.name);
  if (!name) return null;

  const categories = [
    ...new Set(
      asStringArray(doc.field)
        .map(normalizeCategory)
        .filter((c): c is CategoryId => c !== null),
    ),
  ];

  return {
    id: asString(doc._id) || slugify(name),
    name,
    slug: slugify(name),
    description: asString(doc.description),
    technologies: asStringArray(doc.technologies),
    categories,
    type: asString(doc.type).toLowerCase(),
    priority: asNumber(doc.priority),
  };
}

// ---------------------------------------------------------------------------
// Queries used by pages, metadata, sitemap and OG images
// ---------------------------------------------------------------------------

export const getProjects = cache(async (): Promise<ProjectSummary[]> => {
  const raw = await loadRawProjects();
  const seen = new Set<string>();

  return raw
    .map(toSummary)
    .filter((p): p is Omit<ProjectSummary, "rank"> => {
      if (!p || !p.slug) return false;
      const key = slugKey(p.name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name))
    .map((project, index) => ({ ...project, rank: rankFor(index) }));
});

function firstImage(doc: RawDoc | undefined): string | null {
  for (const value of asStringArray(doc?.images)) {
    const url = safeImageUrl(value);
    if (url) return url;
  }
  return null;
}

/** The deck for the projects grid: summaries with a cover screenshot each. */
export const getDeck = cache(async (): Promise<DeckProject[]> => {
  const [projects, details] = await Promise.all([
    getProjects(),
    // Covers are a nicety: without the details collection the deck still
    // renders, every card just shows its suit artwork instead.
    loadRawProjectDetails().catch((): RawDoc[] => []),
  ]);

  const covers = new Map<string, string>();
  for (const detail of details) {
    const key = slugKey(asString(detail.name));
    const cover = firstImage(detail);
    if (key && cover && !covers.has(key)) covers.set(key, cover);
  }

  return projects.map((project) => ({
    ...project,
    cover: covers.get(slugKey(project.name)) ?? null,
  }));
});

export const getProjectBySlug = cache(
  async (slug: string): Promise<ProjectPageData | null> => {
    const [projects, details] = await Promise.all([
      getProjects(),
      loadRawProjectDetails(),
    ]);

    const index = projects.findIndex((p) => matchesSlug(p.name, slug));
    const summary = index >= 0 ? projects[index] : null;
    const detail = details.find((d) => matchesSlug(asString(d.name), slug));

    // A card in the grid without a matching details document still gets a
    // page (built from the summary) instead of the old dead-end 404.
    if (!summary && !detail) return null;

    const name = asString(detail?.name) || summary!.name;
    const detailTech = asStringArray(detail?.technologies);

    const project: ProjectDetail = {
      id: summary?.id ?? (asString(detail?._id) || slugify(name)),
      name,
      slug: summary?.slug ?? slugify(name),
      description: asString(detail?.description) || summary?.description || "",
      technologies: detailTech.length > 0 ? detailTech : (summary?.technologies ?? []),
      categories: summary?.categories ?? [],
      type: summary?.type ?? "",
      priority: summary?.priority ?? 0,
      rank: summary?.rank ?? "?",
      links: normalizeLinks(detail?.links),
      images: asStringArray(detail?.images)
        .map(safeImageUrl)
        .filter((url): url is string => url !== null),
    };

    const hasNeighbors = index >= 0 && projects.length > 1;
    const ref = (p: ProjectSummary): ProjectRef => ({ name: p.name, slug: p.slug });

    return {
      project,
      previous: hasNeighbors ? ref(projects[(index - 1 + projects.length) % projects.length]) : null,
      next: hasNeighbors ? ref(projects[(index + 1) % projects.length]) : null,
    };
  },
);

export const getFeatureCards = cache(async (): Promise<FeatureCard[]> => {
  const [raw, projects] = await Promise.all([
    loadRawFeatures(),
    // Features still render if only the projects collection is unavailable.
    getProjects().catch(() => [] as ProjectSummary[]),
  ]);

  return raw.flatMap((doc, index): FeatureCard[] => {
    const title = asString(doc.title);
    if (!title) return [];

    let href = safeHref(doc.link);
    // Absolute links to this very site become client-side navigations.
    if (href && /^https?:\/\//.test(href)) {
      const url = new URL(href);
      if (url.hostname === site.url.hostname) href = `${url.pathname}${url.search}${url.hash}`;
    }
    // No explicit link? Point the card at the project with the same name.
    if (!href) {
      const match = projects.find((p) => slugKey(p.name) === slugKey(title));
      if (match) href = `/projects/${match.slug}`;
    }

    return [
      {
        id: asString(doc._id) || `feature-${index}`,
        title,
        description: asString(doc.description),
        href,
        external: href !== null && /^(https?:|mailto:)/.test(href),
      },
    ];
  });
});

// Raw documents for the public JSON API (kept response-compatible).
export const getRawProjects = () => loadRawProjects();
export const getRawFeatures = () => loadRawFeatures();
export async function getRawProjectDetail(slug: string): Promise<RawDoc | null> {
  const details = await loadRawProjectDetails();
  return details.find((d) => matchesSlug(asString(d.name), slug)) ?? null;
}

// ---------------------------------------------------------------------------
// Error policy
// ---------------------------------------------------------------------------

const warned = new Set<string>();

function isConfigError(error: unknown): boolean {
  return (
    error instanceof DatabaseConfigError ||
    (error instanceof Error && error.name === "DatabaseConfigError")
  );
}

/**
 * Runs a loader and decides what a failure means:
 *
 * - Missing MONGODB_URI: render a graceful fallback (and log it) so local
 *   development and builds without a database still work.
 * - Any failure during `next build`: fall back instead of failing the whole
 *   deploy; the page is regenerated with real data on the next revalidation.
 * - Any failure while serving: rethrow. For ISR pages Next.js then keeps
 *   serving the last good version; otherwise the nearest error.tsx shows.
 *
 * Pass `{ neverThrow: true }` for things that must always render (sitemap).
 */
export async function settle<T>(
  load: () => Promise<T>,
  fallback: T,
  options: { neverThrow?: boolean } = {},
): Promise<Settled<T>> {
  try {
    return { data: await load(), ok: true };
  } catch (error) {
    const building = process.env.NEXT_PHASE === "phase-production-build";
    if (!isConfigError(error) && !building && !options.neverThrow) throw error;

    const message =
      error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    if (!warned.has(message)) {
      warned.add(message);
      console.warn(`[data] Rendering fallback content. ${message}`);
    }
    return { data: fallback, ok: false };
  }
}
