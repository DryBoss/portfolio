"use client";

import Suit from "@/app/_appComponents/Suit";
import { cx } from "@/app/_appComponents/ui";
import { CATEGORIES, type CategoryId } from "@/lib/categories";

const chipBase =
  "inline-flex min-h-11 items-center gap-2.5 border-2 px-4 text-xs font-bold uppercase leading-none tracking-[0.12em] transition-[translate,box-shadow,background-color] duration-150 ease-out";

/** Idle chips sit up on their shadow… */
const chipIdle =
  "border-edge bg-table text-ink shadow-[4px_4px_0_0_var(--shade)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--shade)]";

/** …the chosen one is pressed down into it. */
const chipActive = "translate-x-1 translate-y-1 border-black bg-tertiary-green text-black shadow-none";

function Count({ value, active }: { value: number; active: boolean }) {
  return (
    <span
      className={cx(
        "min-w-6 rounded-sm px-1.5 py-1 text-center text-[10px]",
        active ? "bg-black/15" : "bg-ink/10",
      )}
    >
      {value}
    </span>
  );
}

export default function Filter({
  counts,
  total,
  current,
  onChange,
}: {
  counts: ReadonlyMap<CategoryId, number>;
  total: number;
  current: CategoryId | null;
  onChange: (category: CategoryId | null) => void;
}) {
  // Only offer suits that are actually in the deck.
  const available = CATEGORIES.filter((category) => (counts.get(category.id) ?? 0) > 0);

  return (
    <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-4">
      <button
        type="button"
        data-sound="flip"
        aria-pressed={current === null}
        onClick={() => onChange(null)}
        className={cx(chipBase, current === null ? chipActive : chipIdle)}
      >
        All
        <Count value={total} active={current === null} />
      </button>

      {available.map((category) => {
        const isActive = current === category.id;
        return (
          <button
            key={category.id}
            type="button"
            data-sound="flip"
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? null : category.id)}
            className={cx(chipBase, isActive ? chipActive : chipIdle)}
          >
            <Suit suit={category.suit} className="h-3" style={isActive ? undefined : { color: category.hex }} />
            {category.label}
            <Count value={counts.get(category.id) ?? 0} active={isActive} />
          </button>
        );
      })}
    </div>
  );
}
