"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

import CardBack from "@/app/_appComponents/CardBack";
import Misdeal from "@/app/_appComponents/Misdeal";
import Modal from "@/app/_appComponents/modal";
import { ArrowUpRightIcon, CheckIcon, CloseIcon, CopyIcon } from "@/app/_appComponents/icons";
import { button, cx, eyebrow } from "@/app/_appComponents/ui";
import { playCardSound } from "@/app/_appComponents/card-sounds";
import type { ProjectPageData } from "@/lib/data";
import Gallery from "./gallery";
import {
  CategoryBadges,
  Description,
  ProjectFacts,
  ProjectPager,
  SuitIndex,
} from "./projectDetail";

const EXIT_MS = 220;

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
    playCardSound("place");
    setClosing(true);
    // Let the exit animation play, then return to the grid underneath.
    timer.current = window.setTimeout(() => router.back(), EXIT_MS);
  }, [router]);

  return (
    <Modal open={!closing} onClose={close} labelledBy={labelledBy} className="w-full max-w-5xl">
      <div className="relative flex h-[min(88dvh,62rem)] flex-col rounded-xl border-[3px] border-edge bg-table text-ink shadow-[14px_14px_0_0_var(--shade)]">
        {/* Close: a red corner tag */}
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute -right-3 -top-3 z-30 flex h-11 w-11 rotate-6 items-center justify-center border-2 border-black bg-card-red text-white shadow-[4px_4px_0_0_#000] transition-[rotate,scale] duration-150 hover:rotate-0 hover:scale-110"
        >
          <CloseIcon className="h-4 w-4" />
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
      className={button({ size: "sm" })}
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
      {state === "copied" ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
      <span aria-live="polite">
        {state === "copied" ? "Link copied" : state === "failed" ? "Copy failed" : "Copy link"}
      </span>
    </button>
  );
}

export default function ProjectModal({ data }: { data: ProjectPageData | null }) {
  const titleId = useId();

  if (!data) {
    return (
      <ModalFrame labelledBy={titleId}>
        <div className="flex flex-1 flex-col items-center justify-center gap-5 p-10 text-center">
          <CardBack className="mb-4 h-36 w-24 -rotate-6" />
          <h2 id={titleId} className="text-2xl font-bold uppercase tracking-[0.12em]">
            This card isn&apos;t in the deck
          </h2>
          <p className="text-base opacity-80">It may have been removed or renamed.</p>
        </div>
      </ModalFrame>
    );
  }

  const { project, previous, next } = data;

  return (
    <ModalFrame labelledBy={titleId}>
      <div className="relative flex-1 overflow-y-auto overscroll-contain p-6 md:p-10">
        <div className="mb-8 flex flex-wrap items-center gap-3 pr-8">
          <CopyLinkButton />
          {/* A plain link (not <Link>) so it opens the standalone page, not this modal. */}
          <a href={`/projects/${project.slug}`} className={button({ size: "sm" })}>
            Full page
            <ArrowUpRightIcon className="h-3 w-3" />
          </a>
          <span className="ml-auto hidden text-[11px] font-bold uppercase tracking-[0.14em] opacity-80 pointer-fine:inline">
            Esc to close{project.images.length > 1 ? " · ← → to browse" : ""}
          </span>
        </div>

        <header className="mb-8">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <SuitIndex rank={project.rank} categories={project.categories} />
            <CategoryBadges categories={project.categories} />
          </div>
          <h2
            id={titleId}
            className="max-w-[32ch] pr-8 text-2xl font-normal uppercase leading-[1.2] tracking-[0.05em] text-balance [overflow-wrap:anywhere] md:text-4xl"
          >
            {project.name}
          </h2>
        </header>

        <div className="mb-12">
          <Gallery
            key={project.slug}
            images={project.images}
            name={project.name}
            globalKeys
            sizes="(min-width: 1024px) 900px, 88vw"
          />
        </div>

        <div className="mb-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section>
            <h3 className={cx(eyebrow, "mb-4")}>About this project</h3>
            <Description text={project.description} className="text-base md:text-lg" />
          </section>
          <ProjectFacts
            links={project.links}
            technologies={project.technologies}
            headingLevel="h3"
            className="self-start"
          />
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
      <div className="flex-1 overflow-hidden p-6 md:p-10" aria-busy="true">
        <h2 id={titleId} className="sr-only">
          Turning the card over…
        </h2>
        <div aria-hidden="true">
          <div className="mb-8 flex gap-3">
            <div className="h-9 w-28 bg-ink/10" />
            <div className="h-9 w-28 bg-ink/10" />
          </div>
          <div className="mb-8">
            <div className="mb-5 h-12 w-9 rounded-md bg-ink/10" />
            <div className="h-10 w-2/3 bg-ink/10" />
          </div>
          <CardBack shimmer className="aspect-video w-full" />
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
        <Misdeal error={error} retry={retry} size="compact" homeLink={false} titleId={titleId} />
      </div>
    </ModalFrame>
  );
}
