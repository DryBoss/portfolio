import { site } from "@/lib/site";
import Suit from "./Suit";

const LINKS = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "ResearchGate", href: site.links.researchgate },
  { label: "Email", href: `mailto:${site.email}` },
];

export default function SiteFooter() {
  return (
    <footer className="mt-24 flex flex-col items-center gap-5 border-t-2 border-ink/15 pt-8 text-center md:flex-row md:justify-between md:text-left">
      <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] font-bold uppercase tracking-[0.18em] opacity-80">
        <span aria-hidden="true" className="flex items-center gap-1.5">
          <Suit suit="♠" />
          <Suit suit="♥" className="text-card-red" />
          <Suit suit="♣" />
          <Suit suit="♦" className="text-card-red" />
        </span>
        <span>Thanks for playing</span>
        <span aria-hidden="true">·</span>
        <span>
          © {new Date().getFullYear()} {site.name}
        </span>
      </p>
      <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[11px] font-bold uppercase tracking-[0.18em]">
        {LINKS.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.href.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="opacity-80 underline-offset-4 transition-opacity hover:underline hover:opacity-100"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
