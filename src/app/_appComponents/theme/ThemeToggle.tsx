"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { THEME_TOGGLE_REQUEST } from "@/app/_appComponents/SiteEffects";
import { ArrowRightIcon } from "@/app/_appComponents/icons";
import { cx, sticker } from "@/app/_appComponents/ui";
import { playClick, playTick, primeAudio } from "./click-sound";
import { toggleTheme, useTheme } from "./theme-store";
import styles from "./themeToggle.module.css";

const HINT_KEY = "lights-hint-seen";

/*
 * The cord's resting shape and the wiggles it morphs through when pulled.
 * Every path starts above the ceiling (y = -66 here, under the ceiling plate)
 * so the cord always hangs from the fixture.
 */
const CORD_PATHS = [
  "M123.228-66.1V121.933",
  "M123.228-66.1V-28.59s28 8.131 28 19.506-18.667 13.005-28 19.507c-9.333 6.502-28 8.131-28 19.506s28 19.507 28 19.507",
  "M123.228-66.1V-28.575s-20 16.871-20 28.468c0 11.597 13.333 18.978 20 28.468 6.667 9.489 20 16.87 20 28.467 0 11.597-20 28.468-20 28.468",
  "M123.228-66.1V-28.569s16 20.623 16 32.782c0 12.16-10.667 21.855-16 32.782-5.333 10.928-16 20.623-16 32.782 0 12.16 16 32.782 16 32.782",
  "M123.228-66.1V-28.563s-10 24.647-10 37.623c0 12.977 6.667 25.082 10 37.623 3.333 12.541 10 24.647 10 37.623 0 12.977-10 37.623-10 37.623",
];

/** While the cord is held, nothing on the page can be selected or dragged. */
function preventDefault(event: Event) {
  event.preventDefault();
}

function holdSelection() {
  window.getSelection()?.removeAllRanges();
  document.documentElement.dataset.pulling = "";
  document.addEventListener("selectstart", preventDefault);
  document.addEventListener("dragstart", preventDefault);
}

function releaseSelection() {
  delete document.documentElement.dataset.pulling;
  document.removeEventListener("selectstart", preventDefault);
  document.removeEventListener("dragstart", preventDefault);
}

/**
 * The ceiling light, on every page: pull the cord (or tap its end) to switch
 * the lights. A visually hidden switch gives keyboard and screen-reader users
 * the same control, and `L` pulls it from anywhere.
 */
export default function ThemeToggle() {
  const cordsRef = useRef<SVGPathElement[]>([]);
  const hitRef = useRef<SVGCircleElement>(null);
  const dummyRef = useRef<SVGGElement>(null);
  const dummyCordRef = useRef<SVGLineElement>(null);
  const [hintWanted, setHintWanted] = useState(false);
  const theme = useTheme();
  const pathname = usePathname();
  // The "pull the cord" tip is for first visits to the home page.
  const showHint = hintWanted && pathname === "/";

  /** Flip the lights, with the switch's click, right away. */
  const flip = useCallback(() => {
    playClick();
    toggleTheme();
    setHintWanted(false);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {
      // Storage unavailable: the hint may show again next visit, harmless.
    }
  }, []);

  // Until GSAP has loaded (or if it never does) a "pull" just flips the lights.
  const pullRef = useRef<() => void>(flip);

  // First-time visitors get a small "pull me" tag once the bulb has dropped in.
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(HINT_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    const timer = window.setTimeout(() => setHintWanted(true), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  // The global "L" shortcut asks us first so the cord can be pulled visibly.
  useEffect(() => {
    const onRequest = (event: Event) => {
      event.preventDefault();
      pullRef.current();
    };
    window.addEventListener(THEME_TOGGLE_REQUEST, onRequest);
    return () => window.removeEventListener(THEME_TOGGLE_REQUEST, onRequest);
  }, []);

  // Draggable pull cord. GSAP is loaded lazily so it never delays first paint,
  // and everything it creates is torn down on unmount (React Strict Mode used
  // to leave a second Draggable behind, making every pull toggle twice).
  useEffect(() => {
    let cancelled = false;
    let teardown: (() => void) | undefined;
    pullRef.current = flip;

    Promise.all([import("gsap"), import("gsap/Draggable"), import("gsap/MorphSVGPlugin")])
      .then(([{ gsap }, { Draggable }, { MorphSVGPlugin }]) => {
        const HIT = hitRef.current;
        const DUMMY = dummyRef.current;
        const DUMMY_CORD = dummyCordRef.current;
        const CORDS = cordsRef.current;
        if (cancelled || !HIT || !DUMMY || !DUMMY_CORD || CORDS.length < 2) return;

        gsap.registerPlugin(Draggable, MorphSVGPlugin);

        const PROXY = document.createElement("div");
        const ENDX = Number(DUMMY_CORD.getAttribute("x2"));
        const ENDY = Number(DUMMY_CORD.getAttribute("y2"));
        const CORD_DURATION = 0.1;
        let draggable: Draggable | undefined;

        const ctx = gsap.context(() => {
          const reset = () => gsap.set(PROXY, { x: ENDX, y: ENDY });
          reset();

          const cordTimeline = gsap.timeline({
            paused: true,
            onStart: () => {
              gsap.set([DUMMY, HIT], { display: "none" });
              gsap.set(CORDS[0], { display: "block" });
            },
            onComplete: () => {
              gsap.set([DUMMY, HIT], { display: "block" });
              gsap.set(CORDS[0], { display: "none" });
              reset();
            },
          });

          for (let i = 1; i < CORDS.length; i++) {
            cordTimeline.add(
              gsap.to(CORDS[0], {
                morphSVG: CORDS[i],
                duration: CORD_DURATION,
                repeat: 1,
                yoyo: true,
              }),
            );
          }

          /** The cord springs back with a wiggle (the lights have already flipped). */
          const wiggle = () => {
            if (!cordTimeline.isActive()) cordTimeline.restart();
          };

          /** Tap, L key or the hidden switch: flip first, then animate. */
          const pull = () => {
            if (cordTimeline.isActive()) return;
            flip();
            wiggle();
          };

          let startX = 0;
          let startY = 0;

          [draggable] = Draggable.create(PROXY, {
            trigger: HIT,
            type: "x,y",
            // pointerX/Y work the same for mouse, pen and touch.
            onPress: function (this: Draggable) {
              holdSelection();
              // Wake audio inside the gesture so the click can play on release.
              primeAudio();
              playTick();
              startX = this.pointerX;
              startY = this.pointerY;
            },
            onDrag: function (this: Draggable) {
              gsap.set(DUMMY_CORD, { attr: { x2: this.x, y2: this.y } });
            },
            onRelease: function (this: Draggable) {
              releaseSelection();
              const pulled = Math.hypot(this.pointerX - startX, this.pointerY - startY) > 50;
              // Switch on release itself: no waiting for the cord to settle.
              if (pulled) flip();
              gsap.to(DUMMY_CORD, {
                attr: { x2: ENDX, y2: ENDY },
                duration: CORD_DURATION,
                onComplete: () => {
                  if (pulled) wiggle();
                  else reset();
                },
              });
            },
            // A tap on the cord's end pulls it too (handy on touch screens).
            onClick: pull,
          });

          pullRef.current = pull;
        });

        teardown = () => {
          draggable?.kill();
          ctx.revert();
          releaseSelection();
        };
      })
      .catch(() => {
        // GSAP failed to load (offline, blocked chunk): the hidden switch and
        // the L shortcut still toggle the lights through `flip`.
      });

    return () => {
      cancelled = true;
      teardown?.();
      pullRef.current = flip;
    };
  }, [flip]);

  return (
    <div className={styles.scene}>
      {/* Keyboard / screen-reader access to the same switch. */}
      <button
        type="button"
        role="switch"
        aria-checked={theme === "light"}
        aria-label="Lights"
        aria-keyshortcuts="L"
        onClick={() => pullRef.current()}
        className="pointer-events-auto sr-only focus:not-sr-only focus:fixed focus:right-24 focus:top-14 focus:z-50 focus:border-2 focus:border-black focus:bg-card-white focus:px-3 focus:py-2 focus:text-[11px] focus:font-bold focus:uppercase focus:tracking-[0.16em] focus:text-black"
      >
        Pull the cord (L)
      </button>

      {showHint && (
        <div aria-hidden="true" className={cx(styles.hint, "animate-fade-in")}>
          <span className={cx(sticker, "animate-wobble bg-card-white")}>
            Pull the cord
            <ArrowRightIcon className="h-2.5 w-auto" />
          </span>
        </div>
      )}

      <svg
        aria-hidden="true"
        className={cx(styles.cords, "animate-drop-in [animation-delay:700ms] [animation-duration:1000ms]")}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMinYMin"
        viewBox="0 0 197.451 481.081"
        onDragStart={(event) => event.preventDefault()}
      >
        <defs>
          <marker id="cord-end" orient="auto" overflow="visible" refX="0" refY="0">
            <path className={styles.cordEnd} fillRule="evenodd" strokeWidth=".2666" d="M.98 0a1 1 0 11-2 0 1 1 0 012 0z" />
          </marker>
        </defs>

        <g>
          {CORD_PATHS.map((d, i) => (
            <path
              key={i}
              ref={(el) => {
                if (el) cordsRef.current[i] = el;
              }}
              className={styles.cord}
              markerEnd="url(#cord-end)"
              fill="none"
              strokeLinecap="square"
              strokeWidth="6"
              d={d}
              transform="translate(-24.503 256.106)"
            />
          ))}

          <g ref={dummyRef} className={styles.dummyCord}>
            {/* Hangs from above the ceiling plate, so it pivots at the fixture. */}
            <line
              ref={dummyCordRef}
              markerEnd="url(#cord-end)"
              x1="98.7255"
              x2="98.7255"
              y1="190"
              y2="380.5405"
              strokeWidth="6"
            />
          </g>

          <circle
            ref={hitRef}
            className={styles.hitSpot}
            cx="98.7255"
            cy="380.5405"
            r="50"
            fill="transparent"
            // Pressing here must never start a text selection.
            onMouseDown={(event) => event.preventDefault()}
          />
        </g>
      </svg>

      <svg
        aria-hidden="true"
        className={cx(styles.bulb, "animate-drop-in [animation-delay:500ms] [animation-duration:1000ms]")}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 197.451 481.081"
      >
        <defs>
          <clipPath id="bulb-cap-clip" clipPathUnits="userSpaceOnUse">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="4.677"
              d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v53.6s-8.825 16-29.203 16c-21.674 0-29.203-16-29.203-16z"
            />
          </clipPath>
        </defs>

        {/* The wire up to the ceiling (the art is drawn upside down, then
            rotated, so "down" here is up on screen). */}
        <line className={styles.wire} x1="98.726" y1="245" x2="98.726" y2="481.081" strokeWidth="10" />

        <g transform="translate(844.069 -645.213)">
          <path
            className={styles.cap}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4.677"
            d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v53.6s-8.825 16-29.203 16c-21.674 0-29.203-16-29.203-16z"
          />
          <path
            className={styles.capShine}
            d="M-778.379 802.873h25.512v118.409h-25.512z"
            clipPath="url(#bulb-cap-clip)"
            transform="matrix(.52452 0 0 .90177 -368.282 82.976)"
          />
          <path
            className={styles.cap}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4"
            d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v0s-8.439 10.115-28.817 10.115c-21.673 0-29.59-10.115-29.59-10.115z"
          />
          <path
            className={styles.capOutline}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4.677"
            d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v53.6s-8.825 16-29.203 16c-21.674 0-29.203-16-29.203-16z"
          />
          <g className={styles.filament} fill="none" strokeLinecap="round" strokeWidth="5">
            <path d="M-752.914 823.875l-8.858-33.06" />
            <path d="M-737.772 823.875l8.858-33.06" />
          </g>
          <path
            className={styles.bulbGlass}
            strokeLinecap="round"
            strokeWidth="5"
            d="M-783.192 803.855c5.251 8.815 5.295 21.32 13.272 27.774 12.299 8.045 36.46 8.115 49.127 0 7.976-6.454 8.022-18.96 13.273-27.774 3.992-6.7 14.408-19.811 14.408-19.811 8.276-11.539 12.769-24.594 12.769-38.699 0-35.898-29.102-65-65-65-35.899 0-65 29.102-65 65 0 13.667 4.217 26.348 12.405 38.2 0 0 10.754 13.61 14.746 20.31z"
          />
          <path
            className={styles.shine}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="12"
            d="M-789.19 757.501a45.897 45.897 0 013.915-36.189 45.897 45.897 0 0129.031-21.957"
          />
        </g>
      </svg>

      {/* The plate on the ceiling that the wire and the cord hang from. */}
      <div aria-hidden="true" className={styles.mount} />
    </div>
  );
}
