import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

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

/** Suits drawn as paths: they render even if the font lacks the glyphs. */
export function Suit({ suit, size, color }: { suit: string; size: number; color: string }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24" };
  switch (suit) {
    case "♥":
      return (
        <svg {...common}>
          <path fill={color} d="M12 21s-7.6-4.7-9.7-9.2C.8 8.5 2.8 4.4 6.6 4.4c2.2 0 3.6 1.2 5.4 3.4 1.8-2.2 3.2-3.4 5.4-3.4 3.8 0 5.8 4.1 4.3 7.4C19.6 16.3 12 21 12 21Z" />
        </svg>
      );
    case "♦":
      return (
        <svg {...common}>
          <path fill={color} d="M12 2 20 12 12 22 4 12Z" />
        </svg>
      );
    case "♣":
      return (
        <svg {...common}>
          <circle fill={color} cx="12" cy="7" r="4.3" />
          <circle fill={color} cx="6.8" cy="13.2" r="4.3" />
          <circle fill={color} cx="17.2" cy="13.2" r="4.3" />
          <path fill={color} d="M10.8 12h2.4l1.6 10H9.2Z" />
        </svg>
      );
    case "★":
      return (
        <svg {...common}>
          <path fill={color} d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.2 5.8 20.9l1.6-7L2 9.2l7.1-.6Z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path fill={color} d="M12 2C9.4 5.6 3.5 8.3 3.5 12.6c0 2.4 1.9 4.3 4.3 4.3 1.5 0 2.7-.7 3.4-1.9-.3 2.3-1.1 4.2-2.6 6h6.8c-1.5-1.8-2.3-3.7-2.6-6 .7 1.2 1.9 1.9 3.4 1.9 2.4 0 4.3-1.9 4.3-4.3C20.5 8.3 14.6 5.6 12 2Z" />
        </svg>
      );
  }
}

/** Faint outlines of cards lying on the table, plus scanlines. */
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
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.12) 50%)",
          backgroundSize: "100% 4px",
        }}
      />
    </>
  );
}
