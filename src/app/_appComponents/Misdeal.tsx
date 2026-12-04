"use client";

import Link from "next/link";
import { useEffect } from "react";
import { cx, voucher, voucherRaised } from "./ui";

/** Server errors carry a digest that matches the entry in the server logs. */
function digestOf(error: unknown): string | undefined {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" ? digest : undefined;
  }
  return undefined;
}

/**
 * Error UI in the site's voice: a card that slipped out of the deck.
 * Used by the route error boundaries (full page) and the project modal (compact).
 */
export default function Misdeal({
  error,
  retry,
  compact = false,
  homeLink = true,
  titleId,
}: {
  error: unknown;
  retry: () => void;
  compact?: boolean;
  homeLink?: boolean;
  /** id for the heading, e.g. to label a dialog. */
  titleId?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = digestOf(error);

  return (
    <div
      role="alert"
      className={cx(
        "flex flex-col items-center justify-center text-center",
        compact ? "px-6 py-16" : "min-h-dvh px-6 py-20",
      )}
    >
      <div
        aria-hidden="true"
        className="animate-wobble mb-10 flex h-44 w-32 flex-col justify-between rounded-lg border-[3px] border-black bg-card-white p-3 text-card-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.15)]"
      >
        <span className="text-left text-sm font-black leading-none">?<br />♠</span>
        <span className="text-5xl font-black leading-none">!</span>
        <span className="rotate-180 text-left text-sm font-black leading-none">?<br />♠</span>
      </div>

      <h1 id={titleId} className={cx("mb-4 font-black uppercase tracking-widest", compact ? "text-2xl" : "text-3xl md:text-5xl")}>
        Misdeal!
      </h1>
      <p className="mb-10 max-w-md text-sm font-bold uppercase leading-relaxed tracking-widest opacity-70">
        Something slipped while dealing this {compact ? "card" : "page"}. It&apos;s not you. Give the deck another shuffle.
      </p>

      <div className="flex flex-wrap justify-center gap-5">
        <button type="button" onClick={retry} className={cx(voucherRaised, "bg-tertiary-green text-black")}>
          Reshuffle
        </button>
        {homeLink && (
          <Link href="/" className={cx(voucher, "bg-primary-light dark:bg-primary-dark")}>
            Home
          </Link>
        )}
      </div>

      {digest && (
        <p className="mt-10 text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">
          Ref // {digest}
        </p>
      )}
    </div>
  );
}
