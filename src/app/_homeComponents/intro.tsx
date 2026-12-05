import Link from "next/link";

import Suit from "@/app/_appComponents/Suit";
import { ArrowUpRightIcon, DownloadIcon, MailIcon } from "@/app/_appComponents/icons";
import { button, cx, eyebrow, sticker } from "@/app/_appComponents/ui";
import { categorySlug, getCategory, type CategoryId } from "@/lib/categories";
import { site } from "@/lib/site";
import CopyEmailButton from "./copyEmail";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** What I work on, as suits of the project deck. */
const FOCUS: { id: CategoryId; label: string }[] = [
  { id: "web", label: "Web apps" },
  { id: "machine learning", label: "Machine learning" },
  { id: "quantum computing", label: "Quantum computing" },
];

const PROFILES = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "ResearchGate", href: site.links.researchgate },
];

const focusChip =
  "inline-flex items-center gap-2 border-2 border-ink/25 px-3 py-2 text-xs font-bold uppercase leading-none tracking-[0.12em]";

/**
 * The intro card. `dealt` lists the suits that have projects in the deck,
 * so a focus area links to its filtered deck only when there is one.
 */
export default function Intro({ dealt }: { dealt: ReadonlySet<CategoryId> }) {
  return (
    <div className="relative">
      <div className="flex flex-wrap items-end gap-x-5 gap-y-4">
        <h1 className="animate-slide-in-left text-5xl font-bold uppercase leading-[0.85] tracking-[0.08em] [animation-delay:200ms] md:text-7xl">
          {site.name}
        </h1>
        <span className={cx(sticker, "animate-fade-in mb-1 -rotate-3 bg-tertiary-green [animation-delay:700ms]")}>
          aka {site.handle}
        </span>
      </div>

      <p className="relative mt-5 pl-4 text-lg font-bold uppercase leading-tight tracking-[0.1em] md:text-2xl">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-tertiary-green" />
        {site.role}
        <span className="block text-sm opacity-75 md:text-lg">& {site.secondaryRole}</span>
      </p>

      <p className="mt-6 max-w-xl text-base leading-relaxed opacity-90 md:text-lg">
        Exploring technology with curiosity. I build full-stack web apps and machine-learning
        systems, and research quantum computing.
      </p>

      <div className="mt-6">
        <h2 className={eyebrow}>Focused on</h2>
        <ul className="mt-3 flex flex-wrap gap-2.5">
          {FOCUS.map((focus) => {
            const category = getCategory(focus.id);
            const suit = (
              <Suit suit={category?.suit ?? "♠"} className="h-3" style={{ color: category?.hex }} />
            );
            return (
              <li key={focus.id}>
                {dealt.has(focus.id) ? (
                  <Link
                    href={`/projects?category=${categorySlug(focus.id)}`}
                    className={cx(
                      focusChip,
                      "transition-[translate,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-edge hover:shadow-[3px_3px_0_0_var(--shade)]",
                    )}
                  >
                    {suit}
                    {focus.label}
                  </Link>
                ) : (
                  <span className={focusChip}>
                    {suit}
                    {focus.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <a href={site.resumePath} {...external} className={button({ tone: "green", size: "lg" })}>
          Get resume
          <DownloadIcon className="h-4 w-4" />
        </a>
        <span className="inline-flex">
          <a href={`mailto:${site.email}`} className={button({ size: "lg" })}>
            <MailIcon className="h-4 w-4" />
            Email me
          </a>
          <CopyEmailButton email={site.email} />
        </span>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t-2 border-dashed border-ink/15 pt-6">
        <ul className="flex flex-wrap gap-3" aria-label="Profiles">
          {PROFILES.map((profile) => (
            <li key={profile.label}>
              <a href={profile.href} {...external} className={button({ tone: "ink", size: "sm" })}>
                {profile.label}
                <ArrowUpRightIcon className="h-3 w-3" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <a
          href={`mailto:${site.email}?subject=Partnership%20inquiry`}
          className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]"
        >
          <Suit suit="♦" className="h-3 text-card-red" />
          <span className="underline decoration-2 underline-offset-4 decoration-ink/30 transition-[text-decoration-color] group-hover:decoration-ink">
            Open to partnerships
          </span>
        </a>
      </div>
    </div>
  );
}
