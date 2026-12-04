import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";

export type Theme = "light" | "dark";

type Origin = { x: number; y: number };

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

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Flip the lights. When the browser supports view transitions the new theme
 * spreads out from `origin` (the bulb, a button…) as a chunky, stepped circle,
 * a retro "lights on" reveal. Everywhere else it switches instantly.
 */
export function toggleTheme(origin?: Origin): Theme {
  const next: Theme = getSnapshot() === "dark" ? "light" : "dark";

  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage unavailable (private mode): the choice simply isn't remembered.
  }

  const canAnimate =
    origin !== undefined &&
    typeof document.startViewTransition === "function" &&
    !prefersReducedMotion();

  if (!canAnimate) {
    applyTheme(next);
    return next;
  }

  const transition = document.startViewTransition(() => applyTheme(next));
  const radius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y),
  );

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${origin.x}px ${origin.y}px)`,
            `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
          ],
        },
        {
          duration: 520,
          easing: "steps(9, end)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      // Transition skipped (tab hidden, another transition started): the
      // theme has already been applied, nothing else to do.
    });

  return next;
}

/** Centre of an element, used as the origin of the light reveal. */
export function originOf(element: Element | null): Origin | undefined {
  if (!element) return undefined;
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
