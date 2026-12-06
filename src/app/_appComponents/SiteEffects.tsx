"use client";

import { useEffect, useLayoutEffect } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";
import {
  applyTheme,
  getStoredTheme,
  getSystemTheme,
  resolveTheme,
  toggleTheme,
} from "./theme/theme-store";
import { playClick } from "./theme/click-sound";
import { isCardSound, playCardSound } from "./card-sounds";

/** Fired before a keyboard toggle so the bulb can animate its cord instead. */
export const THEME_TOGGLE_REQUEST = "theme:toggle-request";

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

let greeted = false;

/**
 * Global, render-less client behaviour shared by every page:
 * theme syncing (system preference, other tabs, dev remounts), the "L" light
 * shortcut, and a small hello for anyone who opens the console.
 */
export default function SiteEffects() {
  // In development React's Strict Mode remount resets <html>'s attributes,
  // dropping the class the head script added. Re-apply it before paint.
  // In production this is a no-op.
  useLayoutEffect(() => {
    applyTheme(resolveTheme());
  }, []);

  useEffect(() => {
    // Follow the OS setting until the visitor picks a theme themselves.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (!getStoredTheme()) applyTheme(getSystemTheme());
    };

    // Keep several open tabs in sync.
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) applyTheme(resolveTheme());
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() !== "l" || isTypingTarget(event.target)) return;

      const handled = !window.dispatchEvent(
        new CustomEvent(THEME_TOGGLE_REQUEST, { cancelable: true }),
      );
      if (handled) return; // the bulb pulled its own cord

      // No ceiling light on this screen (e.g. the last-resort error page).
      playClick();
      toggleTheme();
    };

    // Anything marked data-sound="deal|flip|place" makes its card sound on click.
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const sound = event.target.closest("[data-sound]")?.getAttribute("data-sound");
      if (isCardSound(sound)) playCardSound(sound);
    };

    media.addEventListener("change", onSystemChange);
    document.addEventListener("click", onClick);
    window.addEventListener("storage", onStorage);
    window.addEventListener("keydown", onKeyDown);

    if (!greeted) {
      greeted = true;
      console.log(
        "%c♠ ♥ ♣ ♦  You found the back of the deck.",
        "font: bold 14px monospace; color: #38ad5f;",
      );
      console.log(
        "%cCurious how it's built? The source is on GitHub → https://github.com/DryBoss\nTip: press L to toggle the lights.",
        "font: 12px monospace; color: #7c7774;",
      );
    }

    return () => {
      media.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
