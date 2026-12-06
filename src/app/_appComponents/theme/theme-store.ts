import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";

export type Theme = "light" | "dark";


const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The <html> class (set by the inline head script) is the source of truth. */
function getSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

export function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function resolveTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme();
}

/** Apply without persisting (system changes, cross-tab sync, dev remounts). */
export function applyTheme(theme: Theme) {
  if (getSnapshot() !== theme) {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }
  emit();
}

/**
 * Flip the lights, instantly. Colour transitions (buttons, links) are switched
 * off for the swap, so everything changes in the same frame instead of some
 * parts fading behind the rest.
 */
export function toggleTheme(): Theme {
  const next: Theme = getSnapshot() === "dark" ? "light" : "dark";

  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage unavailable (private mode): the choice simply isn't remembered.
  }

  const root = document.documentElement;
  root.dataset.themeSwitching = "";
  applyTheme(next);
  // Bring transitions back once the new colours have been painted.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      delete root.dataset.themeSwitching;
    }),
  );
  return next;
}
