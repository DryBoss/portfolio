"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import TiltCard from "@/app/_appComponents/TiltCard";
import { cx } from "@/app/_appComponents/ui";
import type { FeatureCard } from "@/lib/data";

const CYCLE_MS = 12_000;
const FLIP_MS = 700;

const FALLBACK: FeatureCard = {
  id: "fallback",
  title: "Fresh Deck",
  description:
    "New highlights are being shuffled in. In the meantime, the whole deck of projects is one click away.",
  href: "/projects",
  external: false,
};

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
}

const noopSubscribe = () => () => {};

/** False during SSR and hydration, true afterwards (no extra effect pass). */
function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

const corner = "absolute text-xs font-bold opacity-20 select-none";

export default function Featured({ features }: { features: FeatureCard[] }) {
  const deck = features.length > 0 ? features : [FALLBACK];
  const count = deck.length;

  const [index, setIndex] = useState(0);
  const [spin, setSpin] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const flipping = useRef(false);
  const swapTimer = useRef<number | undefined>(undefined);
  const reducedMotion = usePrefersReducedMotion();
  const hydrated = useHydrated();

  useEffect(() => () => window.clearTimeout(swapTimer.current), []);

  const advance = (direction: 1 | -1) => {
    if (count < 2 || flipping.current) return;
    const nextIndex = (i: number) => (i + direction + count) % count;

    if (reducedMotion) {
      setIndex(nextIndex);
      return;
    }

    // One full turn: the card back shows half-way, and that's when the
    // face is swapped, so the new highlight is revealed as it turns over.
    flipping.current = true;
    setSpin((s) => s + 360 * direction);
    swapTimer.current = window.setTimeout(() => {
      setIndex(nextIndex);
      swapTimer.current = window.setTimeout(() => {
        flipping.current = false;
      }, FLIP_MS / 2);
    }, FLIP_MS / 2);
  };

  const step = (direction: 1 | -1) => {
    setInteracted(true);
    advance(direction);
  };

  // Modulo keeps us in range if a refreshed deck arrives with fewer cards.
  const position = index % count;
  const feature = deck[position];
  // The countdown only starts once interactive, so a slow load can't leave
  // it finished-but-ignored before the click handlers exist.
  const autoPlay = hydrated && count > 1 && !reducedMotion;
  const paused = hovered || focused;

  const action = feature.href ? (
    feature.external ? (
      <a href={feature.href} target="_blank" rel="noopener noreferrer" className={actionClass}>
        View Details <span aria-hidden="true">↗</span>
      </a>
    ) : (
      <Link href={feature.href} className={actionClass}>
        View Details
      </Link>
    )
  ) : (
    <Link href="/projects" className={actionClass}>
      Browse Projects
    </Link>
  );

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured highlights"
      className="flex flex-col items-center gap-6"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="-rotate-2 transition-[rotate,scale] duration-500 hover:rotate-0 hover:scale-105">
        <TiltCard className="w-72 sm:w-80">
          <div className="[perspective:1400px]">
            <div
              className="relative grid [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.45,0,0.55,1)] motion-reduce:transition-none"
              style={{ transform: `rotateY(${spin}deg)` }}
            >
              {/* FRONT */}
              <article
                aria-roledescription="slide"
                aria-label={`${position + 1} of ${count}`}
                aria-live={interacted ? "polite" : "off"}
                className="relative col-start-1 row-start-1 flex min-h-[450px] flex-col items-center justify-between border-2 border-black bg-primary-light p-8 text-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] [backface-visibility:hidden] dark:shadow-[12px_12px_0px_0px_rgba(255,255,255,0.1)] sm:p-10"
              >
                <span aria-hidden="true" className={cx(corner, "left-2 top-2")}>♠</span>
                <span aria-hidden="true" className={cx(corner, "right-2 top-2")}>♠</span>
                <span aria-hidden="true" className={cx(corner, "bottom-2 left-2 rotate-180")}>♠</span>
                <span aria-hidden="true" className={cx(corner, "bottom-2 right-2 rotate-180")}>♠</span>

                {/* "Top pick" stamp */}
                <div
                  aria-hidden="true"
                  className="absolute -right-4 -top-4 flex h-14 w-14 rotate-12 items-center justify-center border-2 border-black bg-card-red text-center text-[11px] font-black uppercase leading-[1.2] tracking-wide text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  Top
                  <br />
                  Pick
                </div>

                <header className="mt-2 w-full text-center">
                  <div className="mb-6 inline-block border-2 border-black bg-tertiary-green px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                    Highlight
                  </div>
                  <h2 className="border-b-2 border-black/10 pb-4 text-2xl font-black uppercase leading-none tracking-wider [overflow-wrap:anywhere]">
                    {feature.title}
                  </h2>
                </header>

                <div className="flex flex-grow items-center py-6">
                  <p className="line-clamp-6 text-center text-xs font-bold uppercase leading-relaxed tracking-wider opacity-70">
                    {feature.description || "More on this one inside."}
                  </p>
                </div>

                {action}

                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] opacity-[0.03]" />
              </article>

              {/* BACK */}
              <div
                aria-hidden="true"
                className="card-back relative col-start-1 row-start-1 border-2 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] [backface-visibility:hidden] [transform:rotateY(180deg)] dark:shadow-[12px_12px_0px_0px_rgba(255,255,255,0.1)]"
              >
                <div className="absolute inset-3 border-2 border-white/40" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-16 w-16 rotate-45 items-center justify-center border-2 border-white/70 bg-card-red">
                    <span className="-rotate-45 text-2xl font-black text-white">T</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      </div>

      {count > 1 && (
        <div className="flex w-72 items-center gap-3 text-primary-dark dark:text-primary-light sm:w-80">
          <button type="button" onClick={() => step(-1)} aria-label="Previous highlight" className={controlClass}>
            ◀
          </button>
          <div className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-70" aria-hidden="true">
              {position + 1} / {count}
            </span>
            {autoPlay && (
              <div aria-hidden="true" className="h-1 w-full overflow-hidden border border-black/30 dark:border-white/30">
                <div
                  key={position}
                  className="h-full origin-left bg-tertiary-green"
                  style={{
                    animation: `featured-countdown ${CYCLE_MS}ms linear forwards`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                  onAnimationEnd={() => {
                    if (!prefersReducedMotion()) advance(1);
                  }}
                />
              </div>
            )}
          </div>
          <button type="button" onClick={() => step(1)} aria-label="Next highlight" className={controlClass}>
            ▶
          </button>
        </div>
      )}
    </div>
  );
}

const actionClass =
  "w-full border-2 border-black bg-black px-4 py-4 text-center text-[11px] font-black uppercase tracking-[0.3em] text-white transition-[translate,box-shadow] duration-150 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.3)] active:translate-x-0 active:translate-y-0 active:shadow-none";

const controlClass =
  "flex h-9 w-9 shrink-0 items-center justify-center border-2 border-black bg-primary-light text-xs text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:border-white dark:bg-primary-dark dark:text-white dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]";
