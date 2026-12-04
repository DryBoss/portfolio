"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { THEME_TOGGLE_REQUEST } from "@/app/_appComponents/SiteEffects";
import { playClick } from "@/app/_appComponents/theme/click-sound";
import { originOf, toggleTheme, useTheme } from "@/app/_appComponents/theme/theme-store";
import styles from "./themeToggle.module.css";

const HINT_KEY = "lights-hint-seen";

const CORD_PATHS = [
  "M123.228-28.56v150.493",
  "M123.228-28.59s28 8.131 28 19.506-18.667 13.005-28 19.507c-9.333 6.502-28 8.131-28 19.506s28 19.507 28 19.507",
  "M123.228-28.575s-20 16.871-20 28.468c0 11.597 13.333 18.978 20 28.468 6.667 9.489 20 16.87 20 28.467 0 11.597-20 28.468-20 28.468",
  "M123.228-28.569s16 20.623 16 32.782c0 12.16-10.667 21.855-16 32.782-5.333 10.928-16 20.623-16 32.782 0 12.16 16 32.782 16 32.782",
  "M123.228-28.563s-10 24.647-10 37.623c0 12.977 6.667 25.082 10 37.623 3.333 12.541 10 24.647 10 37.623 0 12.977-10 37.623-10 37.623",
];

export default function ThemeToggle() {
  const cordsRef = useRef<SVGPathElement[]>([]);
  const hitRef = useRef<SVGCircleElement>(null);
  const dummyRef = useRef<SVGGElement>(null);
  const dummyCordRef = useRef<SVGLineElement>(null);
  const bulbRef = useRef<SVGSVGElement>(null);
  const [showHint, setShowHint] = useState(false);
  const theme = useTheme();

  /** Flip the lights; the reveal spreads out from the bulb. */
  const flip = useCallback(() => {
    playClick();
    toggleTheme(originOf(bulbRef.current));
    setShowHint(false);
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
    const timer = window.setTimeout(() => setShowHint(true), 1800);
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
              flip();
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

          let startX = 0;
          let startY = 0;

          [draggable] = Draggable.create(PROXY, {
            trigger: HIT,
            type: "x,y",
            onPress: (event: PointerEvent) => {
              startX = event.x;
              startY = event.y;
            },
            onDrag: function (this: Draggable) {
              gsap.set(DUMMY_CORD, { attr: { x2: this.x, y2: this.y } });
            },
            onRelease: (event: PointerEvent) => {
              const travelled = Math.hypot(event.x - startX, event.y - startY);
              gsap.to(DUMMY_CORD, {
                attr: { x2: ENDX, y2: ENDY },
                duration: CORD_DURATION,
                onComplete: () => {
                  if (travelled > 50) cordTimeline.restart();
                  else reset();
                },
              });
            },
          });

          pullRef.current = () => {
            if (!cordTimeline.isActive()) cordTimeline.restart();
          };
        });

        teardown = () => {
          draggable?.kill();
          ctx.revert();
        };
      })
      .catch(() => {
        // GSAP failed to load (offline, blocked chunk): the button and the
        // L shortcut still toggle the lights through `flip`.
      });

    return () => {
      cancelled = true;
      teardown?.();
      pullRef.current = flip;
    };
  }, [flip]);

  return (
    <div>
      {/* Keyboard / screen-reader access to the same switch. */}
      <button
        type="button"
        role="switch"
        aria-checked={theme === "light"}
        aria-label="Lights"
        aria-keyshortcuts="L"
        onClick={() => pullRef.current()}
        className="sr-only focus:not-sr-only focus:fixed focus:right-24 focus:top-14 focus:z-50 focus:border-2 focus:border-black focus:bg-card-white focus:px-3 focus:py-2 focus:text-[10px] focus:font-black focus:uppercase focus:tracking-[0.2em] focus:text-black"
      >
        Pull the cord (L)
      </button>

      {showHint && (
        // Sits in the empty band left of the bulb, pointing at the cord.
        <div aria-hidden="true" className="animate-fade-in pointer-events-none fixed right-[152px] top-[60px] z-30 hidden lg:block">
          <span className="animate-wobble inline-block border-2 border-black bg-card-white px-2 py-1 text-[10px] font-black uppercase tracking-[0.25em] text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            Pull the cord →
          </span>
        </div>
      )}

      <svg
        aria-hidden="true"
        className={`${styles["toggle-scene"]} ${styles["toggle-scene__cords"]} z-30 pointer-events-none animate-drop-in [animation-delay:700ms] [animation-duration:1000ms]`}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMinYMin"
        viewBox="0 0 197.451 481.081"
      >
        <defs>
          {["a", "b", "c", "d", "e"].map((id) => (
            <marker key={id} id={id} orient="auto" overflow="visible" refX="0" refY="0">
              <path
                className={styles["toggle-scene__cord-end"]}
                fillRule="evenodd"
                strokeWidth=".2666"
                d="M.98 0a1 1 0 11-2 0 1 1 0 012 0z"
              />
            </marker>
          ))}
        </defs>

        <g className={styles["toggle-scene__cords"]}>
          {CORD_PATHS.map((d, i) => (
            <path
              key={i}
              ref={(el) => {
                if (el) cordsRef.current[i] = el;
              }}
              className={styles["toggle-scene__cord"]}
              markerEnd="url(#a)"
              fill="none"
              strokeLinecap="square"
              strokeWidth="6"
              d={d}
              transform="translate(-24.503 256.106)"
            />
          ))}

          <g ref={dummyRef} className={styles["toggle-scene__dummy-cord"]}>
            <line
              ref={dummyCordRef}
              markerEnd="url(#a)"
              x1="98.7255"
              x2="98.7255"
              y1="240.5405"
              y2="380.5405"
              strokeWidth="6"
            />
          </g>

          <circle
            ref={hitRef}
            className={styles["toggle-scene__hit-spot"]}
            cx="98.7255"
            cy="380.5405"
            r="50"
            fill="transparent"
          />
        </g>
      </svg>

      <svg
        ref={bulbRef}
        aria-hidden="true"
        className={`${styles["toggle-scene__bulb"]} ${styles["toggle-scene"]} z-30 pointer-events-none animate-drop-in [animation-delay:500ms] [animation-duration:1000ms]`}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 197.451 481.081"
      >
        <defs>
          <clipPath id="g" clipPathUnits="userSpaceOnUse">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="4.677"
              d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v53.6s-8.825 16-29.203 16c-21.674 0-29.203-16-29.203-16z"
            />
          </clipPath>
          <clipPath id="f" clipPathUnits="userSpaceOnUse">
            <path d="M-868.418 945.051c-4.188 73.011 78.255 53.244 150.216 52.941 82.387-.346 98.921-19.444 98.921-47.058 0-27.615-4.788-42.55-73.823-42.55-69.036 0-171.436-30.937-175.314 36.667z" />
          </clipPath>
        </defs>

        <g transform="translate(844.069 -645.213)">
          <path
            className={styles["bulb__cap"]}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4.677"
            d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v53.6s-8.825 16-29.203 16c-21.674 0-29.203-16-29.203-16z"
          />
          <path
            className={styles["bulb__cap-shine"]}
            d="M-778.379 802.873h25.512v118.409h-25.512z"
            clipPath="url(#g)"
            transform="matrix(.52452 0 0 .90177 -368.282 82.976)"
          />
          <path
            className={styles["bulb__cap"]}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4"
            d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v0s-8.439 10.115-28.817 10.115c-21.673 0-29.59-10.115-29.59-10.115z"
          />
          <path
            className={styles["bulb__cap-outline"]}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4.677"
            d="M-774.546 827.629s12.917-13.473 29.203-13.412c16.53.062 29.203 13.412 29.203 13.412v53.6s-8.825 16-29.203 16c-21.674 0-29.203-16-29.203-16z"
          />
          <g className={styles["bulb__filament"]} fill="none" strokeLinecap="round" strokeWidth="5">
            <path d="M-752.914 823.875l-8.858-33.06" />
            <path d="M-737.772 823.875l8.858-33.06" />
          </g>
          <path
            className={styles["bulb__bulb"]}
            strokeLinecap="round"
            strokeWidth="5"
            d="M-783.192 803.855c5.251 8.815 5.295 21.32 13.272 27.774 12.299 8.045 36.46 8.115 49.127 0 7.976-6.454 8.022-18.96 13.273-27.774 3.992-6.7 14.408-19.811 14.408-19.811 8.276-11.539 12.769-24.594 12.769-38.699 0-35.898-29.102-65-65-65-35.899 0-65 29.102-65 65 0 13.667 4.217 26.348 12.405 38.2 0 0 10.754 13.61 14.746 20.31z"
          />
          <circle
            className={styles["bulb__flash"]}
            cx="-745.343"
            cy="743.939"
            r="83.725"
            fill="none"
            strokeDasharray="10,30"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="10"
          />
          <path
            className={styles["bulb__shine"]}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="12"
            d="M-789.19 757.501a45.897 45.897 0 013.915-36.189 45.897 45.897 0 0129.031-21.957"
          />
        </g>
      </svg>
    </div>
  );
}
