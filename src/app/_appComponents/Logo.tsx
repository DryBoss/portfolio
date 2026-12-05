import Link from "next/link";
import { site } from "@/lib/site";
import Suit from "./Suit";
import { cx } from "./ui";

/** The site mark: a small tilted ace that straightens up on hover. */
export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cx("group inline-flex items-center gap-3", className)}>
      <span
        aria-hidden="true"
        className="card-face relative flex h-10 w-[1.875rem] -rotate-6 items-center justify-center rounded-md border-2 border-black shadow-[3px_3px_0_0_var(--table-shade)] transition-[rotate,translate] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:rotate-0"
      >
        <span className="absolute left-[3px] top-[3px] h-1.5 w-1.5 bg-tertiary-green" />
        <Suit suit="♠" className="h-3.5" />
      </span>
      <span className="text-sm font-bold uppercase tracking-[0.2em] max-sm:sr-only">
        {site.handle}
      </span>
      <span className="sr-only">, home</span>
    </Link>
  );
}
