import CardBack from "@/app/_appComponents/CardBack";

/** Shown while the deck is fetched on a client-side navigation. */
export default function LoadingProjects() {
  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pb-16 pt-28 md:px-10 2xl:px-24" aria-busy="true">
      <span className="sr-only" role="status">
        Dealing the projects…
      </span>
      <div className="mb-16 h-24 w-80 max-w-full rotate-1 border-4 border-black/20 dark:border-white/20" />
      <ul className="grid gap-8 p-4 md:grid-cols-2" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <li
            key={index}
            className="animate-deal-in flex items-center gap-6 border-2 border-black/20 p-6 dark:border-white/20"
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <CardBack shimmer className={index % 2 ? "h-32 w-24 rotate-3" : "h-32 w-24 -rotate-3"} />
            <div className="flex flex-1 flex-col gap-3">
              <div className="h-5 w-2/3 bg-black/10 dark:bg-white/10" />
              <div className="h-3 w-full bg-black/5 dark:bg-white/5" />
              <div className="h-3 w-4/5 bg-black/5 dark:bg-white/5" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
