import Menu from "./_homeComponents/menu";
import ThemeToggle from "./_homeComponents/themeToggleComponent/themeToggle";
import Intro from "./_homeComponents/intro";
import Featured from "./_homeComponents/featured";
import Status from "./_homeComponents/status";
import TableBackdrop from "./_appComponents/TableBackdrop";

import { getFeatureCards, settle, type FeatureCard } from "@/lib/data";
import { site } from "@/lib/site";

// Statically rendered, refreshed in the background at most once a minute.
export const revalidate = 60;

/** Fisher–Yates: every regeneration deals the highlights in a new order. */
function shuffle<T>(items: T[]): T[] {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.handle,
  url: site.url.toString(),
  email: `mailto:${site.email}`,
  jobTitle: `${site.role} & ${site.secondaryRole}`,
  knowsAbout: ["Web development", "Machine learning", "Data science", "Quantum computing"],
  sameAs: [site.links.linkedin, site.links.github, site.links.researchgate],
};

export default async function Home() {
  const { data: features } = await settle<FeatureCard[]>(getFeatureCards, []);
  const deck = shuffle(features);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Status />
      <ThemeToggle />
      <Menu />

      <TableBackdrop variant="home" />

      <main
        id="main"
        tabIndex={-1}
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1920px] flex-col items-center gap-14 px-4 pb-60 pt-24 outline-none sm:px-8 lg:flex-row lg:gap-0 lg:px-0 lg:pb-28 lg:pt-14"
      >
        {/* Left: the intro card (the "current hand") */}
        <section aria-label="Introduction" className="flex w-full items-center justify-center lg:flex-[3] lg:p-16">
          <div className="w-full max-w-4xl -rotate-1 transition-[rotate] duration-500 hover:rotate-0">
            <div className="animate-rise-in relative border-[3px] border-black bg-primary-light p-6 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] [animation-delay:100ms] dark:border-white dark:bg-primary-dark dark:shadow-[12px_12px_0px_0px_rgba(255,255,255,0.05)] sm:p-8 md:p-12">
              {/* Card corner accents */}
              <div aria-hidden="true" className="absolute left-2 top-2 h-6 w-6 border-l-2 border-t-2 border-black/20 dark:border-white/20" />
              <div aria-hidden="true" className="absolute bottom-2 right-2 h-6 w-6 border-b-2 border-r-2 border-black/20 dark:border-white/20" />
              <Intro />
            </div>
          </div>
        </section>

        {/* Right: featured highlights (the "shop tray") */}
        <section aria-label="Featured" className="relative flex w-full items-center justify-center lg:flex-[2] lg:px-8">
          {/* Vertical dotted divider with a label */}
          <div aria-hidden="true" className="absolute left-0 top-1/2 hidden w-px -translate-y-1/2 flex-col items-center gap-4 lg:flex">
            <div className="h-32 w-[2px] border-l-2 border-dashed border-black/20 dark:border-white/20" />
            <span className="origin-center rotate-90 whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.5em] opacity-30">
              Featured_Access
            </span>
            <div className="h-32 w-[2px] border-l-2 border-dashed border-black/20 dark:border-white/20" />
          </div>

          <div className="animate-slide-in-right rotate-1 transition-[rotate,scale] duration-500 [animation-delay:1000ms] hover:rotate-0 hover:scale-[1.02]">
            <div className="relative rounded-[2rem] border-2 border-dashed border-black/10 bg-black/[0.02] p-6 dark:border-white/10 dark:bg-white/[0.02] sm:p-10">
              <Featured features={deck} />
            </div>
          </div>
        </section>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
