import type { CategoryId } from "@/lib/categories";
import type { PixelIconName } from "@/lib/pixel-icons";
import { PixelIcon } from "./icons";

/** Card artwork, picked from the project's `type` (then its first category). */
type IconKey = "game" | "research" | "web" | "mobile" | "ml" | "data" | "quantum" | "code";

const ART: Record<IconKey, PixelIconName> = {
  game: "gamepad",
  research: "flask",
  web: "browser",
  mobile: "phone",
  ml: "network",
  data: "chart",
  quantum: "atom",
  code: "code",
};

const CATEGORY_ICON: Record<CategoryId, IconKey> = {
  web: "web",
  mobile: "mobile",
  "machine learning": "ml",
  "quantum computing": "quantum",
  games: "game",
};

function iconKeyFor(type: string, categories: readonly CategoryId[]): IconKey {
  const t = type.toLowerCase();
  if (/game/.test(t)) return "game";
  if (/research|paper|thesis/.test(t)) return "research";
  if (/quantum/.test(t)) return "quantum";
  if (/\bml\b|machine|learning|\bai\b|model/.test(t)) return "ml";
  if (/\bdata\b|analytics|statistic/.test(t)) return "data";
  if (/mobile|android|ios/.test(t)) return "mobile";
  if (/web|site/.test(t)) return "web";
  const category = categories[0];
  return category ? CATEGORY_ICON[category] : "code";
}

export default function ProjectIcon({
  type,
  categories,
  className,
}: {
  type: string;
  categories: readonly CategoryId[];
  /** Replaces the default size (two height utilities would fight). */
  className?: string;
}) {
  return <PixelIcon name={ART[iconKeyFor(type, categories)]} className={className ?? "h-10 w-10"} />;
}
