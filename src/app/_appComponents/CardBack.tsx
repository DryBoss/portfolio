import { cx } from "./ui";

/**
 * A face-down card: used for loading states, empty states and the 404 page.
 * `shimmer` adds a sweeping highlight while something is loading. Position
 * and size it with `className`; it never sets a position of its own, so
 * `absolute` placements work.
 */
export default function CardBack({
  className,
  shimmer = false,
}: {
  className?: string;
  shimmer?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        "card-back overflow-hidden rounded-xl border-[3px] border-black shadow-[6px_6px_0_0_var(--table-shade)]",
        className,
      )}
    >
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="absolute inset-2 rounded-lg border-2 border-white/40" />
        <div className="flex h-12 w-12 rotate-45 items-center justify-center border-2 border-white/70 bg-card-red shadow-[3px_3px_0_0_rgb(0_0_0/0.5)]">
          <span className="-rotate-45 text-lg font-bold text-white">T</span>
        </div>
        {shimmer && <div className="shimmer animate-shimmer absolute inset-0" />}
      </div>
    </div>
  );
}
