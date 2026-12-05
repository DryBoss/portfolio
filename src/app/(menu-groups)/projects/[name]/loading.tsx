import CardBack from "@/app/_appComponents/CardBack";

/** Shown while a project page is fetched on a client-side navigation. */
export default function LoadingProject() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Turning the card over…
      </span>
      <div aria-hidden="true">
        <div className="h-9 w-36 bg-ink/10" />
        <div className="mb-10 mt-10">
          <div className="mb-6 flex gap-3">
            <div className="h-12 w-9 rounded-md bg-ink/10" />
            <div className="h-7 w-24 self-center bg-ink/10" />
          </div>
          <div className="h-14 w-2/3 bg-ink/10" />
        </div>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <CardBack shimmer className="aspect-video w-full" />
          <div className="hidden h-72 rounded-xl border-[3px] border-ink/15 lg:block" />
        </div>
      </div>
    </div>
  );
}
