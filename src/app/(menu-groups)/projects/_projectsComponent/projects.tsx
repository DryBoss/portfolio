"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";

import CardBack from "@/app/_appComponents/CardBack";
import CloudImage from "@/app/_appComponents/CloudImage";
import ProjectIcon from "@/app/_appComponents/ProjectIcon";
import Suit from "@/app/_appComponents/Suit";
import TiltCard from "@/app/_appComponents/TiltCard";
import { ChevronIcon } from "@/app/_appComponents/icons";
import { button, cardFace, cx, eyebrow, tag } from "@/app/_appComponents/ui";
import {
  categoryFromSlug,
  categorySlug,
  getCategory,
  type Category,
  type CategoryId,
} from "@/lib/categories";
import type { DeckProject } from "@/lib/data";
import Filter from "./filter";

function readCategoryFromUrl(): CategoryId | null {
  return categoryFromSlug(new URLSearchParams(window.location.search).get("category"));
}

/** Neutral artwork colour for projects without a category. */
const NO_SUIT = "#7c7774";

/**
 * The project grid plus its category filter. The grid is fully rendered on
 * the server (so it's indexable and instant); the filter state lives in the
 * URL (?category=web) so filtered views can be shared and survive the modal.
 */
export default function ProjectBoard({
  projects,
  available,
}: {
  projects: DeckProject[];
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
      <div className="flex flex-col gap-4">
        <h2 className={eyebrow}>Filter by suit</h2>
        <Filter counts={counts} total={projects.length} current={category} onChange={choose} />
      </div>

      <p role="status" className="mb-8 mt-10 text-xs font-bold uppercase tracking-[0.16em] opacity-80">
        {category
          ? `${visible.length} of ${projects.length} cards · ${activeLabel}`
          : `${projects.length} cards in the deck`}
      </p>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
          <CardBack className="h-36 w-24 -rotate-6" />
          <p className="text-lg font-bold uppercase tracking-[0.12em]">Empty slot</p>
          <p className="max-w-sm text-base leading-relaxed opacity-80">
            No {activeLabel ?? "matching"} projects yet. Try another suit.
          </p>
          <button type="button" onClick={() => choose(null)} className={button()}>
            Show all cards
          </button>
        </div>
      ) : (
        // Re-keyed per filter so the hand is dealt again when it changes.
        <ul key={category ?? "all"} className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((project, index) => (
            <li
              key={project.id}
              className="animate-deal-in"
              style={{ animationDelay: `${Math.min(index, 10) * 70}ms` }}
            >
              <ProjectCard project={project} preload={index < 3} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Artwork for a card without a screenshot: its suit, large, and its icon. */
function CardArt({ project, category }: { project: DeckProject; category: Category | null }) {
  const color = category?.hex ?? NO_SUIT;
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: `color-mix(in srgb, ${color} 24%, #eeeade)` }}
    >
      <Suit
        suit={category?.suit ?? "♠"}
        className="absolute -bottom-6 -right-4 h-40 rotate-12 opacity-20"
        style={{ color }}
      />
      <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-black/20 bg-card-white/70">
        <ProjectIcon type={project.type} categories={project.categories} className="h-10 w-10 text-card-black/80" />
      </span>
    </div>
  );
}

/** One project, printed like a trading card: art, name, type line, text. */
function ProjectCard({ project, preload }: { project: DeckProject; preload: boolean }) {
  const categories = project.categories
    .map((id) => getCategory(id))
    .filter((c): c is Category => c !== null);
  const primary = categories[0] ?? null;
  const accent = primary?.hex ?? NO_SUIT;
  const extraTech = project.technologies.length - 3;

  return (
    <Link href={`/projects/${project.slug}`} scroll={false} data-sound="deal" className="group block h-full rounded-xl focus-visible:outline-offset-4">
      <div className="h-full transition-[translate] duration-300 ease-out group-hover:-translate-y-2 group-focus-visible:-translate-y-2">
        <TiltCard className="h-full rounded-xl" maxTilt={5}>
          <article
            className={cx(
              cardFace,
              "flex h-full flex-col p-3 transition-[box-shadow] duration-300 group-hover:shadow-[10px_10px_0_0_var(--table-shade)]",
            )}
          >
            {/* Art window */}
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg border-2 border-black bg-black/5">
              {project.cover ? (
                <CloudImage
                  src={project.cover}
                  alt=""
                  preload={preload}
                  sizes="(min-width: 1280px) 420px, (min-width: 640px) 46vw, 92vw"
                  className="transition-transform duration-500 ease-out group-hover:scale-105"
                />
              ) : (
                <CardArt project={project} category={primary} />
              )}

              {/* Corner index: rank over suit */}
              <span
                aria-hidden="true"
                className="absolute left-2 top-2 flex min-w-8 flex-col items-center gap-1 rounded-md border-2 border-black bg-card-white px-1.5 py-1.5 text-sm font-bold leading-none shadow-[2px_2px_0_0_#000]"
                style={{ color: accent }}
              >
                {project.rank}
                <Suit suit={primary?.suit ?? "♠"} className="h-2.5" />
              </span>
            </div>

            {/* Name and type line */}
            <div className="px-2 pt-5">
              <h2 className="text-xl font-bold uppercase leading-tight tracking-[0.06em] [overflow-wrap:anywhere]">
                {project.name}
              </h2>
              {categories.length > 0 && (
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold uppercase tracking-[0.14em] opacity-70">
                  {categories.map((c) => (
                    <span key={c.id} className="inline-flex items-center gap-1.5">
                      <Suit suit={c.suit} className="h-2.5" style={{ color: c.hex }} />
                      {c.label}
                    </span>
                  ))}
                </p>
              )}
            </div>

            {/* Text box */}
            <p className="mt-4 line-clamp-3 px-2 text-sm leading-relaxed opacity-85">
              {project.description || "Details inside."}
            </p>

            {/* Stack and call to action */}
            <div className="mt-auto flex items-end justify-between gap-4 px-2 pb-1 pt-6">
              {project.technologies.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <li key={tech} className={tag}>
                      {tech}
                    </li>
                  ))}
                  {extraTech > 0 && (
                    <li className="px-1 py-1 text-[11px] font-bold uppercase tracking-[0.12em] opacity-75">
                      +{extraTech}
                    </li>
                  )}
                </ul>
              ) : (
                <span />
              )}
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-0 transition-opacity duration-300 group-hover:opacity-80 group-focus-visible:opacity-80"
              >
                View
                <ChevronIcon className="h-2.5 w-auto" />
              </span>
            </div>
          </article>
        </TiltCard>
      </div>
    </Link>
  );
}

function EmptyDeck({ available }: { available: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
      <div aria-hidden="true" className="relative mb-4 h-40 w-28">
        <CardBack className="absolute inset-0 -rotate-6" />
        <CardBack className="absolute inset-0 rotate-3" />
      </div>
      <p className="text-lg font-bold uppercase tracking-[0.12em]">
        {available ? "No cards dealt yet" : "The deck is being reshuffled"}
      </p>
      <p className="max-w-md text-base leading-relaxed opacity-80">
        {available
          ? "Projects are on their way. Check back soon."
          : "Projects couldn't be loaded right now. Give it a moment and try again."}
      </p>
      {!available && (
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => router.refresh())}
          className={button({ tone: "green" })}
        >
          {pending ? "Shuffling…" : "Try again"}
        </button>
      )}
    </div>
  );
}
