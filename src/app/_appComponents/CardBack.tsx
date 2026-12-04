import { cx } from "./ui";

/**
 * A face-down card: used for loading states, the featured-card flip and the
 * 404 page. `shimmer` adds a sweeping highlight while something is loading.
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
        "card-back relative overflow-hidden rounded-lg border-[3px] border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.1)]",
        className,
      )}
    >
      <div className="absolute inset-2 rounded-md border-2 border-white/40" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex h-12 w-12 rotate-45 items-center justify-center border-2 border-white/70 bg-card-red shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)]">
          <span className="-rotate-45 text-lg font-black text-white">T</span>
        </div>
      </div>
      {shimmer && <div className="shimmer animate-shimmer absolute inset-0" />}
    </div>
  );
}
