import CardBack from "@/app/_appComponents/CardBack";

/** Shown while a project page is fetched on a client-side navigation. */
export default function LoadingProject() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-28 md:px-10" aria-busy="true">
      <span className="sr-only" role="status">
        Turning the card over…
      </span>
      <div aria-hidden="true">
        <div className="mb-14 border-l-8 border-black/20 py-4 pl-8 dark:border-white/20">
          <div className="mb-6 h-12 w-2/3 bg-black/10 dark:bg-white/10" />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-6 w-20 bg-black/5 dark:bg-white/5" />
            ))}
          </div>
        </div>
        <CardBack shimmer className="aspect-video w-full rounded-none" />
      </div>
    </div>
  );
}
