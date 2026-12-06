import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

import "./globals.css";
import { balatro } from "./fonts";
import InlineScript from "./_appComponents/InlineScript";
import Scanlines from "./_appComponents/Scanlines";
import SiteEffects from "./_appComponents/SiteEffects";
import ThemeToggle from "./_appComponents/theme/ThemeToggle";
import { themeScript } from "@/lib/theme-script";
import { site } from "@/lib/site";

const title = `${site.handle} · ${site.name}, ${site.role} & ML Engineer`;

export const metadata: Metadata = {
  metadataBase: site.url,
  title: {
    default: title,
    template: `%s · ${site.handle}`,
  },
  description: site.description,
  applicationName: site.handle,
  authors: [{ name: site.name, url: site.links.github }],
  creator: site.name,
  keywords: [
    "Taiham",
    "DryBoss",
    "portfolio",
    "full stack developer",
    "machine learning engineer",
    "quantum computing",
    "web development",
    "Next.js",
  ],
  openGraph: {
    type: "website",
    siteName: `${site.handle} · ${site.name}`,
    title,
    description: site.description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
  },
  formatDetection: { email: false, telephone: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#c0bbb3" },
    { media: "(prefers-color-scheme: dark)", color: "#282828" },
  ],
  colorScheme: "light dark",
  // Draw edge to edge on phones (behind Android's gesture bar) instead of
  // leaving a blank strip under the page; spacing uses safe-area insets.
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={balatro.variable} suppressHydrationWarning>
      <head>
        {/* Applies the saved theme before first paint: no light-mode flash. */}
        <InlineScript html={themeScript} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-14 focus:z-[110] focus:border-2 focus:border-black focus:bg-tertiary-green focus:px-4 focus:py-2 focus:text-xs focus:font-black focus:uppercase focus:tracking-[0.2em] focus:text-black"
        >
          Skip to content
        </a>
        {children}
        {/* The ceiling light hangs over every page. */}
        <ThemeToggle />
        <Scanlines />
        <SiteEffects />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
