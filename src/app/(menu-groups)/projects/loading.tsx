import CardBack from "@/app/_appComponents/CardBack";

/** Shown while the deck is fetched on a client-side navigation. */
export default function LoadingProjects() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Dealing the projects…
      </span>
      <div aria-hidden="true">
        <div className="mb-14 h-24 w-72 max-w-full -rotate-1 rounded-xl border-[3px] border-ink/15" />
        <div className="mb-10 flex flex-wrap gap-4">
          {[20, 28, 24, 36].map((width) => (
            <div key={width} className="h-11 bg-ink/10" style={{ width: `${width / 4}rem` }} />
          ))}
        </div>
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <li
              key={index}
              className="animate-deal-in"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <CardBack shimmer className="aspect-[4/5] w-full" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
