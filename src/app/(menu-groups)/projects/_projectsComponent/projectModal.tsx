"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

import CardBack from "@/app/_appComponents/CardBack";
import Misdeal from "@/app/_appComponents/Misdeal";
import Modal from "@/app/_appComponents/modal";
import type { ProjectPageData } from "@/lib/data";
import Gallery from "./gallery";
import {
  CategoryBadges,
  Description,
  ProjectLinks,
  ProjectPager,
  SuitIndex,
  TechTags,
} from "./projectDetail";

const EXIT_MS = 220;

const toolButton =
  "inline-flex items-center gap-2 border-2 border-black/80 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] transition-[translate,background-color,color] duration-150 hover:-translate-y-0.5 hover:bg-black hover:text-white dark:border-white/80 dark:hover:bg-white dark:hover:text-black";

/** Modal chrome shared by the project, loading and error states. */
function ModalFrame({
  labelledBy,
  children,
}: {
  labelledBy: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    // Let the exit animation play, then return to the grid underneath.
    timer.current = window.setTimeout(() => router.back(), EXIT_MS);
  }, [router]);

  return (
    <Modal open={!closing} onClose={close} labelledBy={labelledBy} className="w-full max-w-4xl">
      <div className="relative flex h-[min(85dvh,60rem)] flex-col rounded-sm border-2 border-black bg-primary-light text-primary-dark shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:text-primary-light dark:shadow-[16px_16px_0px_0px_rgba(255,255,255,0.1)]">
        {/* Close: a corner tag */}
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute -right-2 -top-2 z-30 flex h-10 w-10 items-center justify-center border-2 border-black bg-card-red text-xl font-bold text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform hover:scale-110 dark:border-white"
        >
          ✕
        </button>
        {children}
      </div>
    </Modal>
  );
}

function CopyLinkButton() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={toolButton}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setState("copied");
        } catch {
          setState("failed");
        }
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState("idle"), 2500);
      }}
    >
      <span aria-live="polite">
        {state === "copied" ? "✓ Link copied" : state === "failed" ? "Copy failed" : "⧉ Copy link"}
      </span>
    </button>
  );
}

export default function ProjectModal({ data }: { data: ProjectPageData | null }) {
  const titleId = useId();

  if (!data) {
    return (
      <ModalFrame labelledBy={titleId}>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
          <h2 id={titleId} className="text-2xl font-black uppercase tracking-widest">
            This card isn&apos;t in the deck
          </h2>
          <p className="text-xs font-bold uppercase tracking-widest opacity-60">
            It may have been removed or renamed.
          </p>
        </div>
      </ModalFrame>
    );
  }

  const { project, previous, next } = data;

  return (
    <ModalFrame labelledBy={titleId}>
      <div className="relative flex-1 overflow-y-auto overscroll-contain p-6 md:p-12">
        <div className="mb-8 flex flex-wrap items-center gap-3 pr-8">
          <CopyLinkButton />
          {/* A plain link (not <Link>) so it opens the standalone page, not this modal. */}
          <a href={`/projects/${project.slug}`} className={toolButton}>
            ↗ Full page
          </a>
          <span className="ml-auto hidden text-[10px] font-bold uppercase tracking-[0.3em] opacity-50 pointer-fine:inline">
            Esc to close{project.images.length > 1 ? " · ← → to browse" : ""}
          </span>
        </div>

        {/* Header placard */}
        <header className="mb-10 border-l-4 border-black pl-6 dark:border-white">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <SuitIndex rank={project.rank} categories={project.categories} />
            <CategoryBadges categories={project.categories} />
          </div>
          <h2
            id={titleId}
            className="mb-4 pr-8 text-3xl font-black uppercase leading-none tracking-widest [overflow-wrap:anywhere] md:text-5xl"
          >
            {project.name}
          </h2>
          <TechTags technologies={project.technologies} />
        </header>

        <div className="mb-12">
          <Gallery
            key={project.slug}
            images={project.images}
            name={project.name}
            globalKeys
            sizes="(min-width: 896px) 760px, 88vw"
          />
        </div>

        <Description
          text={project.description}
          className="mb-12 border-b-2 border-black/5 pb-12 text-lg font-medium opacity-90 dark:border-white/5 md:text-xl"
        />

        <div className="mb-12">
          <ProjectLinks links={project.links} layout="row" />
        </div>

        <ProjectPager previous={previous} next={next} replace />
      </div>
    </ModalFrame>
  );
}

export function ModalSkeleton() {
  const titleId = useId();
  return (
    <ModalFrame labelledBy={titleId}>
      <div className="flex-1 overflow-hidden p-6 md:p-12" aria-busy="true">
        <h2 id={titleId} className="sr-only">
          Turning the card over…
        </h2>
        <div aria-hidden="true">
          <div className="mb-10 border-l-4 border-black/20 pl-6 dark:border-white/20">
            <div className="mb-4 h-10 w-2/3 bg-black/10 dark:bg-white/10" />
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-5 w-16 bg-black/5 dark:bg-white/5" />
              ))}
            </div>
          </div>
          <CardBack shimmer className="aspect-video w-full rounded-none" />
        </div>
      </div>
    </ModalFrame>
  );
}

export function ModalError({ error, retry }: { error: unknown; retry: () => void }) {
  const titleId = useId();
  return (
    <ModalFrame labelledBy={titleId}>
      <div className="flex-1 overflow-y-auto">
        <Misdeal error={error} retry={retry} compact homeLink={false} titleId={titleId} />
      </div>
    </ModalFrame>
  );
}
