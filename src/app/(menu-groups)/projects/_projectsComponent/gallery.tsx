"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

import CloudImage, { MissingImage } from "@/app/_appComponents/CloudImage";
import { isTypingTarget } from "@/app/_appComponents/SiteEffects";
import { ChevronIcon } from "@/app/_appComponents/icons";
import { cx, iconButton } from "@/app/_appComponents/ui";
import { playCardSound } from "@/app/_appComponents/card-sounds";

// Centred with `top` (not a translate) so the press-down motion still works.
const navButton = cx(
  iconButton({ tone: "paper" }),
  "absolute top-[calc(50%-1.25rem)] z-10 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100",
);

/**
 * Screenshot viewer: arrow keys, swipe, thumbnails and a crossfade.
 * Only the current image and its neighbours are mounted, so the browser
 * fetches exactly the renditions it needs, a step ahead of the visitor.
 */
export default function Gallery({
  images,
  name,
  sizes,
  globalKeys = false,
  preloadFirst = false,
}: {
  images: string[];
  name: string;
  sizes: string;
  /** Listen for ←/→ on the whole page (used inside the modal). */
  globalKeys?: boolean;
  preloadFirst?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const swipeStart = useRef<number | null>(null);

  const go = useCallback(
    (direction: 1 | -1) => {
      playCardSound("flip");
      setIndex((i) => (i + direction + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (!globalKeys || count < 2) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
      if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [globalKeys, count, go]);

  if (count === 0) {
    return (
      <div className="relative aspect-[21/9] w-full overflow-hidden rounded-xl border-[3px] border-black shadow-[8px_8px_0_0_var(--shade)]">
        <MissingImage label="No screenshots yet" />
      </div>
    );
  }

  const onFrameKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (globalKeys) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  };

  const mounted = new Set(
    count < 2 ? [index] : [index, (index + 1) % count, (index - 1 + count) % count],
  );

  return (
    <div className="space-y-4">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${name} screenshots`}
        tabIndex={!globalKeys && count > 1 ? 0 : undefined}
        onKeyDown={onFrameKeyDown}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") swipeStart.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (swipeStart.current === null) return;
          const delta = event.clientX - swipeStart.current;
          swipeStart.current = null;
          if (Math.abs(delta) > 40 && count > 1) go(delta < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
        className="group relative aspect-video w-full touch-pan-y overflow-hidden rounded-xl border-[3px] border-black bg-black shadow-[8px_8px_0_0_var(--shade)]"
      >
        {images.map((src, i) =>
          mounted.has(i) ? (
            <div
              key={src}
              aria-hidden={i !== index}
              className={cx(
                "absolute inset-0 transition-opacity duration-500",
                i === index ? "opacity-100" : "opacity-0",
              )}
            >
              <CloudImage
                src={src}
                alt={`${name}, screenshot ${i + 1} of ${count}`}
                sizes={sizes}
                preload={preloadFirst && i === 0}
              />
            </div>
          ) : null,
        )}

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous screenshot" className={cx(navButton, "left-4")}>
              <ChevronIcon direction="left" className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next screenshot" className={cx(navButton, "right-4")}>
              <ChevronIcon direction="right" className="h-4 w-4" />
            </button>
            <span
              aria-live="polite"
              className="absolute bottom-3 right-3 z-10 rounded-sm border-2 border-black bg-card-white px-2 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-black"
            >
              {index + 1} of {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="no-scrollbar flex gap-3 overflow-x-auto p-1" aria-label="Screenshots">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                data-sound={i === index ? undefined : "flip"}
                onClick={() => setIndex(i)}
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={cx(
                  "relative block h-14 w-24 overflow-hidden rounded-md border-2 transition-[opacity,translate,box-shadow] duration-150 hover:-translate-y-0.5",
                  i === index
                    ? "border-tertiary-green opacity-100 shadow-[3px_3px_0_0_var(--shade)]"
                    : "border-ink/40 opacity-60 hover:opacity-100",
                )}
              >
                <CloudImage src={src} alt="" sizes="96px" compactFallback />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
