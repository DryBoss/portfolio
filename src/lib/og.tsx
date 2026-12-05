import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { suitShape } from "./suits";

/**
 * Shared pieces for the generated Open Graph images (link previews on
 * LinkedIn, Slack, X…). Satori only supports a subset of CSS: flexbox,
 * inline styles, and every multi-child <div> needs an explicit display.
 */

export const OG_SIZE = { width: 1200, height: 630 };

export const OG_COLORS = {
  table: "#282828",
  paper: "#c0bbb3",
  card: "#eeeade",
  ink: "#282828",
  red: "#b23535",
  green: "#38ad5f",
};

let fontData: Promise<Buffer | null> | undefined;

/** The pixel face, read once per server instance. Missing font: default face. */
export async function ogFonts() {
  fontData ??= readFile(join(process.cwd(), "public/fonts/balatro.otf")).catch(() => null);
  const data = await fontData;
  return data ? [{ name: "Pixel", data, weight: 400 as const, style: "normal" as const }] : [];
}

/** The site's pixel-art suits: they render even though the font lacks the glyphs. */
export function Suit({ suit, size, color }: { suit: string; size: number; color: string }) {
  const { d, width, height } = suitShape(suit);
  return (
    <svg width={(size * width) / height} height={size} viewBox={`0 0 ${width} ${height}`}>
      <path fill={color} d={d} />
    </svg>
  );
}

/** Faint outlines of cards lying on the table. */
export function TableDecor() {
  const outline = {
    position: "absolute" as const,
    width: 360,
    height: 470,
    border: "6px solid rgba(255,255,255,0.06)",
    borderRadius: 36,
  };
  return (
    <>
      <div style={{ ...outline, top: -90, left: -70, transform: "rotate(12deg)" }} />
      <div style={{ ...outline, bottom: -130, right: -50, transform: "rotate(-12deg)" }} />
    </>
  );
}
