import Menu from "./_homeComponents/menu";
import Intro from "./_homeComponents/intro";
import Featured from "./_homeComponents/featured";
import Logo from "./_appComponents/Logo";
import Suit from "./_appComponents/Suit";
import TableBackdrop from "./_appComponents/TableBackdrop";
import { cx, panelRaised } from "./_appComponents/ui";

import type { CategoryId } from "@/lib/categories";
import { getFeatureCards, getProjects, settle, type FeatureCard } from "@/lib/data";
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

/** Suits that have at least one project; a nicety, so never fatal. */
async function dealtSuits(): Promise<Set<CategoryId>> {
  try {
    const projects = await getProjects();
    return new Set(projects.flatMap((project) => project.categories));
  } catch {
    return new Set();
  }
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

/** The intro is the ace of spades: the top card of the deck. */
function CardCorner({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx("absolute flex flex-col items-center gap-1 text-base font-bold leading-none opacity-40", className)}
    >
      A
      <Suit suit="♠" className="h-3" />
    </span>
  );
}

export default async function Home() {
  const [{ data: features }, dealt] = await Promise.all([
    settle<FeatureCard[]>(getFeatureCards, []),
    dealtSuits(),
  ]);
  const deck = shuffle(features);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Menu />

      <TableBackdrop variant="home" />

      <header className="animate-fade-in absolute left-0 top-0 z-20 px-5 pt-6 sm:px-8 sm:pt-8">
        <Logo />
      </header>

      <main
        id="main"
        tabIndex={-1}
        // Top padding keeps the hanging bulb clear of the cards below it.
        className="relative z-10 mx-auto grid min-h-dvh w-full max-w-[1440px] items-center gap-16 px-4 pb-56 pt-36 outline-none sm:px-8 sm:pt-44 md:pb-64 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8 lg:px-12 lg:pb-40 lg:pt-28 xl:px-16"
      >
        {/* The intro card: who, what, and how to get in touch. */}
        <section aria-label="Introduction" className="flex justify-center lg:justify-end">
          <div className="w-full max-w-3xl -rotate-1 transition-[rotate] duration-500 hover:rotate-0">
            <div
              className={cx(
                panelRaised,
                "animate-rise-in relative rounded-2xl px-9 py-10 [animation-delay:100ms] sm:p-12",
              )}
            >
              <CardCorner className="left-3.5 top-3.5" />
              <CardCorner className="bottom-3.5 right-3.5 rotate-180" />
              <Intro dealt={dealt} />
            </div>
          </div>
        </section>

        {/* Featured highlights, dealt in from the right. */}
        <section aria-label="Featured" className="flex justify-center">
          <div className="animate-slide-in-right [animation-delay:900ms]">
            <Featured features={deck} />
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
