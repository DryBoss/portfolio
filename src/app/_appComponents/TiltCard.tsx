"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "./ui";

/**
 * Lets a card follow the mouse like one held up to the light, with a
 * holographic foil sheen. Mouse only (touch scrolling stays untouched) and
 * disabled for people who prefer reduced motion.
 */
export default function TiltCard({
  children,
  className,
  maxTilt = 7,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const reset = () => {
    cancelAnimationFrame(frame.current);
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    delete el.dataset.tilting;
  };

  return (
    <div
      ref={ref}
      className={cx("tilt-card relative", className)}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const el = ref.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
          el.style.setProperty("--ry", `${((x - 0.5) * maxTilt * 2).toFixed(2)}deg`);
          el.style.setProperty("--rx", `${((0.5 - y) * maxTilt * 2).toFixed(2)}deg`);
          el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
          el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
          el.dataset.tilting = "";
        });
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
      <span aria-hidden="true" className="foil" />
    </div>
  );
}
