import type { ReactNode } from "react";
import Suit from "./Suit";
import { cx, panel } from "./ui";

/**
 * A section's title placard: tilted like a card tossed on the table, with the
 * section's suit in the corners. The lead sits beside it on wide screens.
 */
export default function PageTitle({
  title,
  icon,
  suit,
  lead,
  children,
}: {
  title: string;
  icon: ReactNode;
  suit: string;
  lead?: ReactNode;
  /** Extra content under the lead (stats, actions). */
  children?: ReactNode;
}) {
  return (
    <div className="mb-14 flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-14">
      <div className="animate-rise-in shrink-0 self-start -rotate-1 transition-[rotate] duration-300 ease-out hover:rotate-0">
        <div className={cx(panel, "relative flex items-center gap-5 rounded-xl px-8 py-6 md:px-10 md:py-7")}>
          <Suit suit={suit} className="absolute left-3 top-3 h-3 opacity-40" />
          <Suit suit={suit} className="absolute bottom-3 right-3 h-3 rotate-180 opacity-40" />
          <span className="h-10 w-10 shrink-0 md:h-12 md:w-12">{icon}</span>
          <h1 className="text-3xl font-bold uppercase leading-none tracking-[0.1em] md:text-5xl">
            {title}
          </h1>
        </div>
      </div>

      {(lead || children) && (
        <div className="animate-fade-in max-w-2xl [animation-delay:200ms]">
          {lead && <p className="text-base leading-relaxed opacity-85 md:text-lg">{lead}</p>}
          {children}
        </div>
      )}
    </div>
  );
}
