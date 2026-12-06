"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import Suit from "@/app/_appComponents/Suit";
import TiltCard from "@/app/_appComponents/TiltCard";
import { ArrowUpRightIcon, ChevronIcon } from "@/app/_appComponents/icons";
import { button, cardFaceRaised, cx, iconButton, sticker } from "@/app/_appComponents/ui";
import type { FeatureCard } from "@/lib/data";
import { playCardSound } from "@/app/_appComponents/card-sounds";

const CYCLE_MS = 12_000;
const FLIP_MS = 700;
/** With more highlights than this, the pips become a "3 / 12" counter. */
const MAX_PIPS = 8;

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

function Corner({ className }: { className: string }) {
  return <Suit suit="♠" className={cx("absolute h-3 opacity-30", className)} />;
}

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

  // Modulo keeps us in range if a refreshed deck arrives with fewer cards.
  const position = index % count;
  const feature = deck[position];

  /**
   * Turn the card over to another highlight. One full turn: the back shows
   * half-way, which is when the face is swapped, so the new highlight is
   * revealed as the card comes round.
   */
  const flipTo = (target: number, direction: 1 | -1) => {
    if (count < 2 || flipping.current) return;

    if (reducedMotion) {
      setIndex(target);
      return;
    }

    flipping.current = true;
    setSpin((s) => s + 360 * direction);
    swapTimer.current = window.setTimeout(() => {
      setIndex(target);
      swapTimer.current = window.setTimeout(() => {
        flipping.current = false;
      }, FLIP_MS / 2);
    }, FLIP_MS / 2);
  };

  const step = (direction: 1 | -1) => {
    setInteracted(true);
    if (count > 1) playCardSound("flip");
    flipTo((position + direction + count) % count, direction);
  };

  const jump = (target: number) => {
    setInteracted(true);
    if (target === position) return;
    playCardSound("flip");
    flipTo(target, target > position ? 1 : -1);
  };

  // The countdown only starts once interactive, so a slow load can't leave
  // it finished-but-ignored before the click handlers exist.
  const autoPlay = hydrated && count > 1 && !reducedMotion;
  const paused = hovered || focused;
  const actionClass = button({ tone: "ink", className: "w-full" });

  const action = feature.href ? (
    feature.external ? (
      <a href={feature.href} target="_blank" rel="noopener noreferrer" className={actionClass}>
        View details <ArrowUpRightIcon className="h-3.5 w-3.5" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    ) : (
      <Link href={feature.href} className={actionClass}>
        View details
      </Link>
    )
  ) : (
    <Link href="/projects" className={actionClass}>
      Browse projects
    </Link>
  );

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured highlights"
      className="flex flex-col items-center gap-7"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="rotate-2 transition-[rotate,scale] duration-500 hover:rotate-0 hover:scale-[1.03]">
        <TiltCard className="w-72 rounded-xl sm:w-80">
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
                className={cx(
                  cardFaceRaised,
                  "relative col-start-1 row-start-1 flex min-h-[420px] flex-col p-7 [backface-visibility:hidden] sm:p-8",
                )}
              >
                <Corner className="left-3 top-3" />
                <Corner className="right-3 top-3" />
                <Corner className="bottom-3 left-3 rotate-180" />
                <Corner className="bottom-3 right-3 rotate-180" />

                <div
                  aria-hidden="true"
                  className="absolute -right-4 -top-4 flex h-14 w-14 rotate-12 items-center justify-center border-2 border-black bg-card-red text-center text-[11px] font-bold uppercase leading-[1.2] tracking-wide text-white shadow-[4px_4px_0_0_#000]"
                >
                  Top
                  <br />
                  Pick
                </div>

                <header className="mt-3 text-center">
                  <span className={cx(sticker, "bg-tertiary-green")}>Highlight</span>
                  <h2 className="mt-6 text-2xl font-bold uppercase leading-tight tracking-[0.08em] [overflow-wrap:anywhere]">
                    {feature.title}
                  </h2>
                </header>

                <div aria-hidden="true" className="mx-auto my-6 h-0.5 w-16 bg-ink/15" />

                <p className="line-clamp-6 flex-1 text-center text-sm leading-relaxed opacity-80">
                  {feature.description || "More on this one inside."}
                </p>

                <div className="mt-6">{action}</div>
              </article>

              {/* BACK */}
              <div
                aria-hidden="true"
                className="card-back relative col-start-1 row-start-1 rounded-xl border-[3px] border-black shadow-[10px_10px_0_0_var(--table-shade)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
              >
                <div className="absolute inset-3 rounded-lg border-2 border-white/40" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-16 w-16 rotate-45 items-center justify-center border-2 border-white/70 bg-card-red">
                    <span className="-rotate-45 text-2xl font-bold text-white">T</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      </div>

      {count > 1 && (
        <div className="flex w-72 items-center gap-3 sm:w-80">
          <button type="button" onClick={() => step(-1)} aria-label="Previous highlight" className={iconButton()}>
            <ChevronIcon direction="left" className="h-4 w-4" />
          </button>

          <div className="flex flex-1 flex-col items-center gap-2.5">
            {count <= MAX_PIPS ? (
              <ul className="flex items-center gap-1" aria-label="Highlights">
                {deck.map((item, i) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => jump(i)}
                      aria-label={`Show highlight ${i + 1}: ${item.title}`}
                      aria-current={i === position ? "true" : undefined}
                      className="group flex h-7 w-6 items-center justify-center"
                    >
                      <span
                        className={cx(
                          "block h-2.5 w-2.5 rotate-45 border-2 border-ink transition-[background-color,scale] duration-200",
                          i === position ? "scale-125 bg-ink" : "group-hover:bg-ink/40",
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-80" aria-hidden="true">
                {position + 1} / {count}
              </span>
            )}

            {autoPlay && (
              <div aria-hidden="true" className="h-1 w-full max-w-36 overflow-hidden bg-ink/15">
                <div
                  key={position}
                  className="h-full origin-left bg-tertiary-green"
                  style={{
                    animation: `featured-countdown ${CYCLE_MS}ms linear forwards`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                  onAnimationEnd={() => {
                    if (!prefersReducedMotion()) flipTo((position + 1) % count, 1);
                  }}
                />
              </div>
            )}
          </div>

          <button type="button" onClick={() => step(1)} aria-label="Next highlight" className={iconButton()}>
            <ChevronIcon direction="right" className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
