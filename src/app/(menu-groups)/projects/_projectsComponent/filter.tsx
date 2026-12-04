"use client";

import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { cx } from "@/app/_appComponents/ui";

const chipBase =
  "relative inline-flex items-center gap-2 border-2 px-5 py-2 text-xs font-bold uppercase tracking-[0.15em] transition-[translate,box-shadow,background-color] duration-150 ease-out";

const chipIdle =
  "border-black bg-primary-light text-current shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] dark:hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)]";

const chipActive =
  "translate-x-[2px] translate-y-[2px] border-black bg-tertiary-green text-black shadow-none";

function ActiveSticker() {
  return (
    <span aria-hidden="true" className="absolute -right-2 -top-2 flex h-4 w-4 rotate-45 items-center justify-center bg-black dark:bg-white">
      <span className="h-2 w-2 bg-tertiary-green" />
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
    <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-5 text-primary-dark dark:text-primary-light">
      <button
        type="button"
        aria-pressed={current === null}
        onClick={() => onChange(null)}
        className={cx(chipBase, current === null ? chipActive : chipIdle)}
      >
        {current === null && <ActiveSticker />}
        All
        <span className="opacity-60">{total}</span>
      </button>

      {available.map((category) => {
        const isActive = current === category.id;
        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? null : category.id)}
            className={cx(chipBase, isActive ? chipActive : chipIdle)}
          >
            {isActive && <ActiveSticker />}
            <span aria-hidden="true" style={isActive ? undefined : { color: category.hex }}>
              {category.suit}
            </span>
            {category.label}
            <span className="opacity-60">{counts.get(category.id)}</span>
          </button>
        );
      })}
    </div>
  );
}
