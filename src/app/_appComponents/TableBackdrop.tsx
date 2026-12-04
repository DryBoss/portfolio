import { cx } from "./ui";

/**
 * Faint outlines of cards lying on the table behind the content.
 * Each page keeps the arrangement it had; they now drift very slightly.
 */
const LAYOUTS = {
  home: [
    "top-[-10%] left-[-5%] w-96 h-[30rem] border-[4px] rounded-3xl rotate-12",
    "bottom-[-10%] right-[-5%] w-96 h-[30rem] border-[4px] rounded-3xl -rotate-12",
  ],
  projects: [
    "top-40 left-[2%] w-72 h-48 border-2 rounded-xl rotate-6",
    "top-1/2 right-[5%] w-64 h-96 border-2 rounded-xl -rotate-12",
  ],
  research: [
    "top-20 right-[10%] w-64 h-96 border-4 rounded-2xl rotate-12",
    "bottom-20 left-[5%] w-48 h-72 border-4 rounded-2xl -rotate-6",
  ],
} as const;

export type BackdropVariant = keyof typeof LAYOUTS;

export default function TableBackdrop({ variant }: { variant: BackdropVariant }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {LAYOUTS[variant].map((shape, index) => (
        <div
          key={shape}
          className={cx(
            "absolute border-black/5 dark:border-white/5 animate-float",
            shape,
          )}
          style={{ animationDelay: `${index * -3.5}s` }}
        />
      ))}
    </div>
  );
}
