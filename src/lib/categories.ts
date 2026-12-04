/**
 * Project categories double as the "suits" of the deck: each one gets a suit
 * glyph and an accent colour that is reused on filter chips, card corners and
 * OG images so the whole site speaks the same visual language.
 */

export const CATEGORIES = [
  {
    id: "web",
    label: "Web",
    suit: "♠",
    accent: "var(--color-tertiary-blue)",
    hex: "#6f87c4",
  },
  {
    id: "mobile",
    label: "Mobile",
    suit: "♦",
    accent: "var(--color-tertiary-red)",
    hex: "#d58c70",
  },
  {
    id: "machine learning",
    label: "Machine Learning",
    suit: "♣",
    accent: "var(--color-tertiary-green)",
    hex: "#38ad5f",
  },
  {
    id: "quantum computing",
    label: "Quantum Computing",
    suit: "♥",
    accent: "var(--color-tertiary-purple)",
    hex: "#8f6fc4",
  },
  {
    id: "games",
    label: "Games",
    suit: "★",
    accent: "var(--color-card-red)",
    hex: "#b23535",
  },
] as const;

export type Category = (typeof CATEGORIES)[number];
export type CategoryId = Category["id"];

const ALIASES: Record<string, CategoryId> = {
  web: "web",
  "web development": "web",
  website: "web",
  mobile: "mobile",
  android: "mobile",
  ios: "mobile",
  "machine learning": "machine learning",
  ml: "machine learning",
  ai: "machine learning",
  "deep learning": "machine learning",
  "data science": "machine learning",
  "quantum computing": "quantum computing",
  quantum: "quantum computing",
  games: "games",
  game: "games",
  gaming: "games",
};

const BY_ID = new Map<string, Category>(CATEGORIES.map((c) => [c.id, c]));

export function normalizeCategory(value: string): CategoryId | null {
  const key = value.trim().toLowerCase().replace(/[-_]+/g, " ");
  return ALIASES[key] ?? null;
}

export function getCategory(id: string | null | undefined): Category | null {
  if (!id) return null;
  return BY_ID.get(id) ?? BY_ID.get(normalizeCategory(id) ?? "") ?? null;
}

export function categoryFromSlug(slug: string | null): CategoryId | null {
  if (!slug) return null;
  return normalizeCategory(slug.replace(/-/g, " "));
}

export function categorySlug(id: CategoryId): string {
  return id.replace(/\s+/g, "-");
}

/** Card ranks, highest first: the top-priority project is the Ace. */
const RANKS = ["A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"];

export function rankFor(index: number): string {
  return RANKS[index % RANKS.length];
}
