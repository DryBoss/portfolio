import CardBack from "@/app/_appComponents/CardBack";
import { ArrowUpRightIcon } from "@/app/_appComponents/icons";
import { button, cx, panel } from "@/app/_appComponents/ui";
import { site } from "@/lib/site";

type Publication = {
  title: string;
  venue: string;
  year: string;
  url?: string;
};

// Add real entries here as they become available: title, venue/journal, year, and an optional link.
const publications: Publication[] = [];

export default function Publications() {
  if (publications.length === 0) {
    return (
      <div className={cx(panel, "flex flex-col items-center gap-8 rounded-xl px-6 py-12 text-center sm:flex-row sm:px-10 sm:text-left")}>
        <div aria-hidden="true" className="relative h-28 w-20 shrink-0">
          <CardBack className="absolute inset-0 -rotate-6" />
          <CardBack className="absolute inset-0 rotate-6" />
        </div>
        <div className="flex-1">
          <p className="text-lg font-bold uppercase tracking-[0.12em]">No papers dealt yet</p>
          <p className="mt-2 max-w-lg text-base leading-relaxed opacity-80">
            Published work will be listed here. In the meantime, follow along on ResearchGate.
          </p>
        </div>
        <a href={site.links.researchgate} target="_blank" rel="noopener noreferrer" className={button({ tone: "green" })}>
          Follow on ResearchGate
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    );
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {publications.map((pub) => {
        const card = (
          <div className="card-face h-full rounded-xl border-[3px] border-black p-6 shadow-[6px_6px_0_0_var(--table-shade)] transition-[translate,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[8px_8px_0_0_var(--table-shade)]">
            <h3 className="mb-3 text-base font-bold uppercase leading-snug tracking-[0.06em] md:text-lg">
              {pub.title}
            </h3>
            <p className="text-sm opacity-75">
              {pub.venue} · {pub.year}
            </p>
          </div>
        );

        return (
          <li key={`${pub.title}-${pub.year}`}>
            {pub.url ? (
              <a href={pub.url} target="_blank" rel="noopener noreferrer" className="block h-full">
                {card}
              </a>
            ) : (
              card
            )}
          </li>
        );
      })}
    </ul>
  );
}
