"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@/app/_appComponents/icons";
import { cx, iconButton } from "@/app/_appComponents/ui";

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
        className={iconButton({ size: "lg", className: "-ml-0.5" })}
      >
        {state === "copied" ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
      </button>
      <span
        role="status"
        className={cx(
          "pointer-events-none absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2 whitespace-nowrap border-2 border-black bg-black px-2 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-opacity duration-200",
          state === "idle" ? "opacity-0" : "opacity-100",
          // The address itself, if copying failed: shown as typed, selectable.
          state === "failed" && "pointer-events-auto select-all normal-case tracking-normal",
        )}
      >
        {state === "copied" ? "Email copied!" : state === "failed" ? email : ""}
      </span>
    </span>
  );
}
