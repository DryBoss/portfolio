import localFont from "next/font/local";

/** The pixel display face. Self-hosted, preloaded and swapped in (no invisible text). */
export const balatro = localFont({
  src: "../../public/fonts/balatro.otf",
  variable: "--font-balatro",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
});
