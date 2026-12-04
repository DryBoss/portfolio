"use client";

import { useEffect, useRef, useState } from "react";
import { cx, voucher } from "@/app/_appComponents/ui";

type CopyState = "idle" | "copied" | "failed";

/** Copies the email address for visitors without a configured mail client. */
export default function CopyEmailButton({ email }: { email: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      // Clipboard blocked (permissions, insecure context): show the address.
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 3000);
  };

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={copy}
        aria-label="Copy email address"
        title="Copy email address"
        className={cx(voucher, "-ml-0.5 bg-tertiary-red/20 px-3")}
      >
        {state === "copied" ? (
          <span aria-hidden="true">✓</span>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
            <rect x="8" y="8" width="12" height="12" />
            <path d="M16 8V4H4v12h4" />
          </svg>
        )}
      </button>
      <span
        role="status"
        className={cx(
          "pointer-events-none absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2 whitespace-nowrap border-2 border-black bg-black px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white transition-opacity duration-200 dark:border-white dark:bg-white dark:text-black",
          state === "idle" ? "opacity-0" : "opacity-100",
        )}
      >
        {state === "copied" ? "Email copied!" : state === "failed" ? email : ""}
      </span>
    </span>
  );
}
