"use client";

import Link from "next/link";
import { useEffect } from "react";
import Suit from "./Suit";
import { button, cardFace, cx } from "./ui";

/** Server errors carry a digest that matches the entry in the server logs. */
function digestOf(error: unknown): string | undefined {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" ? digest : undefined;
  }
  return undefined;
}

const SIZES = {
  /** Replaces the whole page (root error boundaries). */
  screen: "min-h-dvh px-6 py-20",
  /** Inside the site frame, under the header. */
  section: "px-2 py-10 md:py-16",
  /** Inside the project modal. */
  compact: "px-6 py-14",
} as const;

/**
 * Error UI in the site's voice: a card that slipped out of the deck.
 * Used by the route error boundaries and the project modal.
 */
export default function Misdeal({
  error,
  retry,
  size = "screen",
  homeLink = true,
  titleId,
}: {
  error: unknown;
  retry: () => void;
  size?: keyof typeof SIZES;
  homeLink?: boolean;
  /** id for the heading, e.g. to label a dialog. */
  titleId?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = digestOf(error);
  const small = size === "compact";
  // In the modal the page underneath keeps its own h1.
  const Heading = small ? "h2" : "h1";

  return (
    <div role="alert" className={cx("flex flex-col items-center justify-center text-center", SIZES[size])}>
      <div
        aria-hidden="true"
        className={cx(cardFace, "animate-wobble mb-10 flex h-44 w-32 flex-col justify-between p-3")}
      >
        <span className="flex flex-col items-start gap-1 text-sm font-bold leading-none">
          ?
          <Suit suit="♠" />
        </span>
        <span className="text-5xl font-bold leading-none">!</span>
        <span className="flex rotate-180 flex-col items-start gap-1 text-sm font-bold leading-none">
          ?
          <Suit suit="♠" />
        </span>
      </div>

      <Heading
        id={titleId}
        className={cx("mb-4 font-bold uppercase tracking-[0.12em]", small ? "text-2xl" : "text-3xl md:text-5xl")}
      >
        Misdeal!
      </Heading>
      <p className="mb-10 max-w-md text-base leading-relaxed opacity-80">
        Something slipped while dealing this {small ? "card" : "page"}. It&apos;s not you: give the
        deck another shuffle.
      </p>

      <div className="flex flex-wrap justify-center gap-4">
        <button type="button" onClick={retry} className={button({ tone: "green", size: "lg" })}>
          Reshuffle
        </button>
        {homeLink && (
          <Link href="/" className={button({ size: "lg" })}>
            Back to home
          </Link>
        )}
      </div>

      {digest && (
        <p className="mt-10 text-[11px] font-bold uppercase tracking-[0.18em] opacity-70">
          Error code: <span className="select-all">{digest}</span>
        </p>
      )}
    </div>
  );
}
