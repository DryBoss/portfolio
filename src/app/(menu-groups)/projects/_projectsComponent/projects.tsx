"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";

import ProjectIcon from "@/app/_appComponents/ProjectIcon";
import { cx, voucher } from "@/app/_appComponents/ui";
import { categoryFromSlug, categorySlug, getCategory, type CategoryId } from "@/lib/categories";
import type { ProjectSummary } from "@/lib/data";
import Filter from "./filter";

function readCategoryFromUrl(): CategoryId | null {
  return categoryFromSlug(new URLSearchParams(window.location.search).get("category"));
}

/**
 * The project grid plus its category filter. The grid is fully rendered on
 * the server (so it's indexable and instant); the filter state lives in the
 * URL (?category=web) so filtered views can be shared and survive the modal.
 */
export default function ProjectBoard({
  projects,
  available,
}: {
  projects: ProjectSummary[];
  /** False when the database couldn't be reached while this page was built. */
  available: boolean;
}) {
  const [category, setCategory] = useState<CategoryId | null>(null);

  // Restore the filter from the URL (deep links, back/forward). While a
  // project modal is open the URL is /projects/<name>; leave the filter be.
  useEffect(() => {
    const sync = () => {
      if (window.location.pathname.replace(/\/$/, "") === "/projects") {
        setCategory(readCategoryFromUrl());
      }
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const choose = (next: CategoryId | null) => {
    setCategory(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("category", categorySlug(next));
    else url.searchParams.delete("category");
    window.history.replaceState(null, "", url);
  };

  const counts = useMemo(() => {
    const map = new Map<CategoryId, number>();
    for (const project of projects) {
      for (const id of project.categories) map.set(id, (map.get(id) ?? 0) + 1);
    }
    return map;
  }, [projects]);

  const visible = category ? projects.filter((p) => p.categories.includes(category)) : projects;
  const activeLabel = getCategory(category)?.label;

  if (projects.length === 0) {
    return <EmptyDeck available={available} />;
  }

  return (
    <div>
      <div className="my-10 inline-block rounded-lg border-2 border-dashed border-black/20 bg-black/[0.03] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)] dark:border-white/20 dark:bg-white/[0.03]">
        <Filter counts={counts} total={projects.length} current={category} onChange={choose} />
      </div>

      <p role="status" className="mb-2 px-4 text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">
        {category
          ? `${visible.length} of ${projects.length} cards · ${activeLabel}`
          : `${projects.length} cards in the deck`}
      </p>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
          <span className="text-sm font-bold uppercase tracking-[0.5em] opacity-60">Empty slot</span>
          <p className="text-xs font-bold uppercase tracking-widest opacity-50">
            No {activeLabel ?? "matching"} projects yet. Try another suit.
          </p>
          <button type="button" onClick={() => choose(null)} className={cx(voucher, "bg-primary-light dark:bg-primary-dark")}>
            Show all cards
          </button>
        </div>
      ) : (
        // Re-keyed per filter so the hand is dealt again when it changes.
        <ul key={category ?? "all"} className="grid items-start gap-8 p-4 text-primary-dark dark:text-primary-light md:grid-cols-2">
          {visible.map((project, index) => (
            <li
              key={project.id}
              className="animate-deal-in"
              style={{ animationDelay: `${Math.min(index, 10) * 70}ms` }}
            >
              <ProjectCard project={project} mirrored={index % 2 !== 0} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectCard({ project, mirrored }: { project: ProjectSummary; mirrored: boolean }) {
  const category = getCategory(project.categories[0]);
  const extraTech = project.technologies.length - 3;

  return (
    <Link
      href={`/projects/${project.slug}`}
      scroll={false}
      className="group block rounded-sm focus-visible:outline-offset-4"
    >
      <article className="relative border-2 border-black bg-primary-light p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-[translate,box-shadow] duration-300 group-hover:-translate-x-1 group-hover:-translate-y-2 group-hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.1)] dark:group-hover:shadow-[10px_10px_0px_0px_rgba(255,255,255,0.2)]">
        {/* Corner index, like a real card: rank over suit */}
        <span
          aria-hidden="true"
          className={cx(
            "absolute top-2 flex flex-col items-center text-xs font-black leading-none",
            mirrored ? "right-2" : "left-2",
          )}
          style={category ? { color: category.hex } : undefined}
        >
          <span>{project.rank}</span>
          <span>{category?.suit ?? "♠"}</span>
        </span>

        <div className={cx("flex flex-col gap-6", mirrored ? "md:flex-row-reverse md:text-right" : "md:flex-row")}>
          {/* Card art */}
          <div
            className={cx(
              "flex h-32 w-24 shrink-0 items-center justify-center rounded border-2 border-black/20 bg-black/5 transition-[rotate,scale] duration-500 group-hover:scale-110 dark:border-white/20 dark:bg-white/5",
              mirrored ? "rotate-3 group-hover:rotate-6" : "-rotate-3 group-hover:-rotate-6",
            )}
            style={
              category
                ? { backgroundColor: `color-mix(in srgb, ${category.hex} 16%, transparent)` }
                : undefined
            }
          >
            <ProjectIcon
              type={project.type}
              categories={project.categories}
              className="opacity-80 transition-opacity group-hover:opacity-100"
            />
          </div>

          {/* Content */}
          <div className="flex min-w-0 flex-col justify-center">
            <h2 className="text-xl font-bold uppercase tracking-widest [overflow-wrap:anywhere]">
              {project.name}
            </h2>

            {project.description && (
              <p className="my-3 line-clamp-2 text-sm leading-relaxed opacity-75">{project.description}</p>
            )}

            <ul className={cx("mt-auto flex flex-wrap gap-2", mirrored ? "md:justify-end" : "justify-start")}>
              {project.technologies.slice(0, 3).map((tech) => (
                <li
                  key={tech}
                  className="border-2 border-black/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest dark:border-white/20"
                >
                  {tech}
                </li>
              ))}
              {extraTech > 0 && (
                <li className="px-1 py-0.5 text-[10px] font-bold uppercase tracking-widest opacity-60">
                  +{extraTech}
                </li>
              )}
            </ul>
          </div>
        </div>

        <span
          aria-hidden="true"
          className={cx(
            "absolute bottom-2 text-[10px] font-black uppercase tracking-[0.3em] opacity-0 transition-opacity duration-300 group-hover:opacity-60 group-focus-visible:opacity-60",
            mirrored ? "left-3" : "right-3",
          )}
        >
          {mirrored ? "◀ Inspect" : "Inspect ▶"}
        </span>
      </article>
    </Link>
  );
}

function EmptyDeck({ available }: { available: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-24 text-center">
      <span className="text-sm font-bold uppercase tracking-[0.5em] opacity-60">
        {available ? "No cards dealt yet" : "The deck is being reshuffled"}
      </span>
      <p className="max-w-md text-xs font-bold uppercase leading-relaxed tracking-widest opacity-50">
        {available
          ? "Projects are on their way. Check back soon."
          : "Projects couldn't be loaded right now. Give it a moment and try again."}
      </p>
      {!available && (
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => router.refresh())}
          className={cx(voucher, "bg-tertiary-green text-black disabled:opacity-60")}
        >
          {pending ? "Shuffling…" : "Try again"}
        </button>
      )}
    </div>
  );
}
