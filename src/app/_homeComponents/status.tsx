import { site } from "@/lib/site";

function TickerItems({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div
      aria-hidden={duplicate || undefined}
      className="flex shrink-0 items-center gap-6 pr-6 lg:gap-8 lg:pr-0"
    >
      <span>Quantum computing & ML researcher</span>
      <span className="text-tertiary-green" aria-hidden="true">
        •
      </span>
      <span>Full Stack Web Dev</span>
      <span className="text-tertiary-green" aria-hidden="true">
        •
      </span>
      <a
        href={`mailto:${site.email}?subject=Partnership%20inquiry`}
        tabIndex={duplicate ? -1 : undefined}
        className="whitespace-nowrap bg-black px-2 py-0.5 text-white transition-colors hover:bg-tertiary-green hover:text-black dark:bg-white dark:text-black"
      >
        Open to partnerships
      </a>
    </div>
  );
}

/**
 * Top status bar. On small screens the text scrolls as a seamless marquee
 * (two identical halves, translated by -50%), paused on hover; on large
 * screens it sits still. Pure CSS: no JavaScript involved.
 */
export default function Status() {
  return (
    <div className="animate-drop-in fixed left-0 top-0 z-40 flex min-h-[40px] w-full items-center border-b-4 border-black bg-primary-light px-6 py-2 text-primary-dark dark:border-white dark:bg-primary-dark dark:text-primary-light">
      {/* "Online" chip */}
      <span
        aria-hidden="true"
        className="relative mr-4 h-3 w-3 shrink-0 overflow-hidden border-2 border-black bg-tertiary-green shadow-[0_0_10px_rgba(34,197,94,0.5)] dark:border-white"
      >
        <span className="animate-blink absolute inset-0 bg-white opacity-40" />
      </span>

      <div className="group flex-1 overflow-hidden">
        <div className="flex w-max text-[10px] font-black uppercase tracking-[0.3em] group-hover:[animation-play-state:paused] max-lg:animate-marquee md:text-xs">
          <TickerItems />
          <div className="lg:hidden">
            <TickerItems duplicate />
          </div>
        </div>
      </div>
    </div>
  );
}
