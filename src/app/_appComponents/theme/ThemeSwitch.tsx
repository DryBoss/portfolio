"use client";

import { useRef } from "react";
import { originOf, toggleTheme, useTheme } from "./theme-store";
import { playClick } from "./click-sound";

/**
 * Compact light switch for inner pages (the home page has the pull-cord bulb).
 * Labels are swapped with CSS `dark:` variants so the right text is painted
 * on first load, before React hydrates.
 */
export default function ThemeSwitch() {
  const theme = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lightsOn = theme === "light";

  return (
    <button
      ref={buttonRef}
      type="button"
      role="switch"
      aria-checked={lightsOn}
      aria-label="Lights"
      title="Toggle lights (L)"
      data-theme-origin
      onClick={() => {
        playClick();
        toggleTheme(originOf(buttonRef.current));
      }}
      className="group flex items-center gap-2 px-3 py-2 text-xs font-black uppercase tracking-[0.2em] border-2 border-black dark:border-white bg-primary-light dark:bg-primary-dark transition-[translate,box-shadow] duration-150 ease-out hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.15)] active:translate-x-0 active:translate-y-0 active:shadow-none"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12"
      >
        <path
          d="M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2Z"
          className="fill-[#f4d35e] stroke-black dark:fill-transparent dark:stroke-white"
          strokeWidth="1.6"
        />
        <path
          d="M9 21h6"
          className="stroke-black dark:stroke-white"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M10 10l2 3 2-3"
          fill="none"
          className="stroke-black/70 dark:stroke-white/40"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="dark:hidden">Lights on</span>
      <span className="hidden dark:inline">Lights off</span>
      <kbd className="hidden pointer-fine:inline-block ml-1 px-1 text-[10px] leading-4 border border-current opacity-50">
        L
      </kbd>
    </button>
  );
}
