import Link from "next/link";
import type { ReactElement } from "react";

import { getCategory, type CategoryId } from "@/lib/categories";
import type { ProjectLink, ProjectLinkKind, ProjectRef } from "@/lib/data";
import { cx, tag } from "@/app/_appComponents/ui";

/*
 * Presentational pieces shared by the project modal and the full project
 * page, so both views stay consistent. No hooks: usable on server or client.
 */

export function SuitIndex({ rank, categories }: { rank: string; categories: readonly CategoryId[] }) {
  const category = getCategory(categories[0]);
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-10 w-8 flex-col items-center justify-center border-2 border-black bg-card-white text-sm font-black leading-none text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
      style={category ? { color: category.hex } : undefined}
    >
      <span>{rank}</span>
      <span>{category?.suit ?? "♠"}</span>
    </span>
  );
}

export function CategoryBadges({ categories }: { categories: readonly CategoryId[] }) {
  if (categories.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Categories">
      {categories.map((id) => {
        const category = getCategory(id);
        if (!category) return null;
        return (
          <li
            key={id}
            className="inline-flex items-center gap-1.5 border-2 border-black bg-card-white px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-black"
          >
            <span aria-hidden="true" style={{ color: category.hex }}>
              {category.suit}
            </span>
            {category.label}
          </li>
        );
      })}
    </ul>
  );
}

export function TechTags({ technologies, solid = false }: { technologies: string[]; solid?: boolean }) {
  if (technologies.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
      {technologies.map((tech) => (
        <li
          key={tech}
          className={cx(
            tag,
            solid && "border-black bg-primary-light px-3 py-1 dark:border-white dark:bg-primary-dark",
          )}
        >
          {tech}
        </li>
      ))}
    </ul>
  );
}

export function Description({ text, className }: { text: string; className?: string }) {
  if (!text) {
    return (
      <p className={cx("font-bold uppercase tracking-widest opacity-50", className)}>
        Documentation for this card is still being written.
      </p>
    );
  }
  return (
    <div className={cx("space-y-5 leading-relaxed", className)}>
      {text
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
    </div>
  );
}

const LINK_ICONS: Record<ProjectLinkKind, ReactElement> = {
  source: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
    </svg>
  ),
  live: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  ),
  paper: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7" />
    </svg>
  ),
  video: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M7 4v16l13-8z" />
    </svg>
  ),
  other: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  ),
};

const LINK_TONES: Record<ProjectLinkKind, string> = {
  source: "bg-black text-white dark:bg-white dark:text-black",
  live: "bg-tertiary-green text-black",
  paper: "bg-primary-light text-black dark:bg-transparent dark:text-white",
  video: "bg-card-red text-white",
  other: "bg-primary-light text-black dark:bg-transparent dark:text-white",
};

export function ProjectLinks({
  links,
  layout = "row",
}: {
  links: ProjectLink[];
  layout?: "row" | "column";
}) {
  if (links.length === 0) {
    return (
      <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-50">
        No public links for this one yet.
      </p>
    );
  }

  return (
    <ul className={cx("flex gap-5", layout === "row" ? "flex-col sm:flex-row sm:flex-wrap" : "flex-col")}>
      {links.map((link) => {
        const external = !link.url.startsWith("/");
        return (
          <li key={link.url} className={layout === "row" ? "sm:min-w-[12rem] sm:flex-1" : undefined}>
            <a
              href={link.url}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={cx(
                "flex w-full items-center justify-center gap-3 border-2 border-black px-4 py-4 text-center text-xs font-bold uppercase tracking-[0.2em] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-[translate,box-shadow] duration-150 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[9px_9px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:border-white dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.08)]",
                LINK_TONES[link.kind],
              )}
            >
              {LINK_ICONS[link.kind]}
              <span className="[overflow-wrap:anywhere]">{link.label}</span>
              {external && <span className="sr-only">(opens in a new tab)</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** "Previous card / Next card" navigation at the bottom of a project. */
export function ProjectPager({
  previous,
  next,
  replace = false,
}: {
  previous: ProjectRef | null;
  next: ProjectRef | null;
  /** In the modal, step through the deck without stacking history entries. */
  replace?: boolean;
}) {
  if (!previous && !next) return null;

  const item = (ref: ProjectRef, direction: "previous" | "next") => (
    <Link
      href={`/projects/${ref.slug}`}
      replace={replace}
      scroll={!replace}
      rel={direction === "previous" ? "prev" : "next"}
      className={cx(
        "group flex min-w-0 flex-1 flex-col gap-1 border-2 border-black bg-primary-light px-4 py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-[translate,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]",
        direction === "next" && "items-end text-right",
      )}
    >
      <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">
        {direction === "previous" ? "◀ Previous card" : "Next card ▶"}
      </span>
      <span className="w-full truncate text-sm font-black uppercase tracking-widest">{ref.name}</span>
    </Link>
  );

  return (
    <nav aria-label="More projects" className="flex flex-col gap-4 sm:flex-row">
      {previous && item(previous, "previous")}
      {next && item(next, "next")}
    </nav>
  );
}
