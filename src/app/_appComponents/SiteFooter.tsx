import { site } from "@/lib/site";

const LINKS = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "ResearchGate", href: site.links.researchgate },
  { label: "Email", href: `mailto:${site.email}` },
];

export default function SiteFooter() {
  return (
    <footer className="mt-20 flex flex-col items-center gap-4 border-t-2 border-black/10 pt-8 text-center dark:border-white/10 md:flex-row md:justify-between md:text-left">
      <p className="text-[10px] font-bold uppercase tracking-[0.5em] opacity-50">
        End of Transmission // {new Date().getFullYear()}
      </p>
      <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[10px] font-bold uppercase tracking-[0.3em]">
        {LINKS.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.href.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="opacity-60 underline-offset-4 transition-opacity hover:underline hover:opacity-100"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
