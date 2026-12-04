import { site } from "@/lib/site";
import { cx, voucher } from "@/app/_appComponents/ui";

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
      <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
        <p className="text-sm font-bold uppercase tracking-widest opacity-70 md:text-base">
          No published papers yet.
        </p>
        <a
          href={site.links.researchgate}
          target="_blank"
          rel="noopener noreferrer"
          className={cx(voucher, "bg-primary-green/20")}
        >
          Follow on ResearchGate
        </a>
      </div>
    );
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {publications.map((pub) => {
        const card = (
          <div className="h-full border-2 border-black bg-primary-light p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-[translate,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
            <h3 className="mb-3 text-sm font-black uppercase leading-snug tracking-wide md:text-base">
              {pub.title}
            </h3>
            <p className="text-xs font-bold uppercase tracking-widest opacity-70">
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
