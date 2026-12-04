"use client";

import "./globals.css";
import { balatro } from "./fonts";
import InlineScript from "./_appComponents/InlineScript";
import Misdeal from "./_appComponents/Misdeal";
import { themeScript } from "@/lib/theme-script";

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the
 * whole document, so it brings its own <html>, theme script, font and styles.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={balatro.variable} suppressHydrationWarning>
      <head>
        <title>Misdeal · DryBoss</title>
        <InlineScript html={themeScript} />
      </head>
      <body>
        <main>
          <Misdeal error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
