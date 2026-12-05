import Link from "next/link";

import PageTitle from "@/app/_appComponents/PageTitle";
import { TrophyIcon } from "@/app/_appComponents/icons";
import { button } from "@/app/_appComponents/ui";
import AchievementsCard from "./_achievementsComponent/achievements";

export default function Achievements() {
  return (
    <>
      <PageTitle title="Achievements" suit="★" icon={<TrophyIcon className="h-full w-full" />} />

      <section className="flex flex-col items-center py-6 text-center">
        <AchievementsCard />
        <h2 className="mb-4 text-2xl font-bold uppercase tracking-[0.12em]">Still being dealt</h2>
        <p className="mb-10 max-w-md text-base leading-relaxed opacity-80">
          Milestones are being collected for this hand. Meanwhile, the rest of the deck is open.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/projects" className={button({ tone: "green" })}>
            Projects
          </Link>
          <Link href="/research" className={button()}>
            Research
          </Link>
        </div>
      </section>
    </>
  );
}
