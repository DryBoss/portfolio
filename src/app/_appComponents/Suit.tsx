import type { CSSProperties } from "react";
import { suitShape } from "@/lib/suits";
import { cx } from "./ui";

/**
 * A pixel-art suit (♠ ♥ ♦ ♣ ★). Sized with the text around it unless a size
 * class is passed (the defaults live in globals.css, `.suit`), and drawn in
 * `currentColor`. Always decorative: say the suit in words if it matters.
 */
export default function Suit({
  suit,
  className,
  style,
}: {
  suit: string;
  className?: string;
  style?: CSSProperties;
}) {
  const { d, width, height } = suitShape(suit);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      fill="currentColor"
      className={cx("suit", className)}
      style={{ aspectRatio: `${width} / ${height}`, ...style }}
    >
      <path d={d} />
    </svg>
  );
}
