import type { Metadata } from "next";
import Link from "next/link";

import CardBack from "./_appComponents/CardBack";
import PageShell from "./_appComponents/PageShell";
import Suit from "./_appComponents/Suit";
import { button, cardFaceRaised, cx } from "./_appComponents/ui";

export const metadata: Metadata = {
  title: "Card not found",
  description: "This card isn't in the deck.",
};

export default function NotFound() {
  return (
    <PageShell>
      <div className="flex flex-col items-center py-6 text-center md:py-10">
        {/* The "hand": a face-down card and the one that wasn't there */}
        <div aria-hidden="true" className="relative mb-14 flex h-60 items-center justify-center">
          <CardBack className="animate-rise-in absolute h-56 w-40 -translate-x-16 -rotate-12 [animation-delay:150ms]" />
          <div
            className={cx(
              cardFaceRaised,
              "animate-rise-in relative flex h-60 w-44 translate-x-10 rotate-6 flex-col justify-between p-3 text-card-red [animation-delay:350ms]",
            )}
          >
            <span className="flex flex-col items-start gap-1 text-base font-bold leading-none">
              4
              <Suit suit="♥" className="h-3" />
            </span>
            <span className="text-6xl font-bold leading-none tracking-[0.08em]">404</span>
            <span className="flex rotate-180 flex-col items-start gap-1 text-base font-bold leading-none">
              4
              <Suit suit="♥" className="h-3" />
            </span>
          </div>
        </div>

        <h1 className="mb-4 text-2xl font-bold uppercase tracking-[0.12em] md:text-4xl">
          This card isn&apos;t in the deck
        </h1>
        <p className="mb-12 max-w-md text-base leading-relaxed opacity-80">
          The page you&apos;re looking for was discarded, or it was never dealt at all.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/" className={button({ tone: "green", size: "lg" })}>
            Back to home
          </Link>
          <Link href="/projects" className={button({ size: "lg" })}>
            Browse projects
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
