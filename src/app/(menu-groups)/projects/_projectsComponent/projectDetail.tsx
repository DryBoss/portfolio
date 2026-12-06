import Link from "next/link";
import type { ReactElement } from "react";

import Suit from "@/app/_appComponents/Suit";
import {
  ArrowUpRightIcon,
  ChevronIcon,
  CodeBracketsIcon,
  LinkIcon,
  PageIcon,
  PlayIcon,
} from "@/app/_appComponents/icons";
import { button, cx, eyebrow, panel, tag, type ButtonTone } from "@/app/_appComponents/ui";
import { getCategory, type CategoryId } from "@/lib/categories";
import type { ProjectLink, ProjectLinkKind, ProjectRef } from "@/lib/data";

/*
 * Presentational pieces shared by the project modal and the full project
 * page, so both views stay consistent. No hooks: usable on server or client.
 */

/** The card's corner index: rank over suit, in the suit's colour. */
export function SuitIndex({ rank, categories }: { rank: string; categories: readonly CategoryId[] }) {
  const category = getCategory(categories[0]);
  return (
    <span
      aria-hidden="true"
      className="card-face inline-flex h-12 w-9 flex-col items-center justify-center gap-1 rounded-md border-2 border-black text-base font-bold leading-none shadow-[3px_3px_0_0_var(--table-shade)]"
      style={category ? { color: category.hex } : undefined}
    >
      {rank}
      <Suit suit={category?.suit ?? "♠"} className="h-3" />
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
            className="card-face inline-flex items-center gap-2 rounded-sm border-2 border-black px-2.5 py-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.16em]"
          >
            <Suit suit={category.suit} className="h-2.5" style={{ color: category.hex }} />
            {category.label}
          </li>
        );
      })}
    </ul>
  );
}

export function TechTags({ technologies }: { technologies: string[] }) {
  if (technologies.length === 0) {
    return <p className="text-sm opacity-80">Stack details coming soon.</p>;
  }
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
      {technologies.map((tech) => (
        <li key={tech} className={tag}>
          {tech}
        </li>
      ))}
    </ul>
  );
}

export function Description({ text, className }: { text: string; className?: string }) {
  if (!text) {
    return (
      <p className={cx("leading-relaxed opacity-80", className)}>
        The write-up for this card is still being written.
      </p>
    );
  }
  return (
    <div className={cx("max-w-[68ch] space-y-5 leading-relaxed", className)}>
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

const iconClass = "h-4 w-4 shrink-0";

const LINK_ICONS: Record<ProjectLinkKind, ReactElement> = {
  source: <CodeBracketsIcon className={iconClass} />,
  live: <ArrowUpRightIcon className={iconClass} />,
  paper: <PageIcon className={iconClass} />,
  video: <PlayIcon className={iconClass} />,
  other: <LinkIcon className={iconClass} />,
};

const LINK_TONES: Record<ProjectLinkKind, ButtonTone> = {
  live: "green",
  source: "ink",
  paper: "paper",
  video: "red",
  other: "paper",
};

/** Live demo first, then source, papers, videos and the rest. */
const LINK_ORDER: ProjectLinkKind[] = ["live", "source", "paper", "video", "other"];

export function ProjectLinks({ links }: { links: ProjectLink[] }) {
  if (links.length === 0) {
    return <p className="text-sm leading-relaxed opacity-80">No public links for this one yet.</p>;
  }

  const sorted = [...links].sort((a, b) => LINK_ORDER.indexOf(a.kind) - LINK_ORDER.indexOf(b.kind));

  return (
    <ul className="flex flex-col gap-3">
      {sorted.map((link) => {
        const external = !link.url.startsWith("/");
        return (
          <li key={link.url}>
            <a
              href={link.url}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={button({ tone: LINK_TONES[link.kind], className: "w-full" })}
            >
              {LINK_ICONS[link.kind]}
              <span className="truncate">{link.label}</span>
              {external && <span className="sr-only">(opens in a new tab)</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Links and stack, side by side with the write-up. */
export function ProjectFacts({
  links,
  technologies,
  headingLevel: Heading = "h2",
  className,
}: {
  links: ProjectLink[];
  technologies: string[];
  /** h2 on the project page, h3 in the modal (whose title is an h2). */
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cx(panel, "flex flex-col gap-8 rounded-xl p-6", className)}>
      <section>
        <Heading className={cx(eyebrow, "mb-4")}>Links</Heading>
        <ProjectLinks links={links} />
      </section>
      <section>
        <Heading className={cx(eyebrow, "mb-4")}>Built with</Heading>
        <TechTags technologies={technologies} />
      </section>
    </div>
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
      data-sound="flip"
      className={cx(
        "group flex min-w-0 flex-1 flex-col gap-2 rounded-lg border-2 border-edge bg-table px-5 py-4 shadow-[4px_4px_0_0_var(--shade)] transition-[translate,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_var(--shade)]",
        direction === "next" && "items-end text-right",
      )}
    >
      <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] opacity-80">
        {direction === "previous" ? (
          <>
            <ChevronIcon direction="left" className="h-2.5 w-auto" />
            Previous card
          </>
        ) : (
          <>
            Next card
            <ChevronIcon direction="right" className="h-2.5 w-auto" />
          </>
        )}
      </span>
      <span className="w-full truncate text-base font-bold uppercase tracking-[0.08em]">{ref.name}</span>
    </Link>
  );

  return (
    <nav aria-label="More projects" className="flex flex-col gap-4 sm:flex-row">
      {previous && item(previous, "previous")}
      {next && item(next, "next")}
    </nav>
  );
}
