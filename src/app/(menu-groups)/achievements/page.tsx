import Link from "next/link";

import PageShell from "@/app/_appComponents/PageShell";
import { cx, voucher } from "@/app/_appComponents/ui";
import Title from "./_achievementsComponent/title";
import AchievementsCard from "./_achievementsComponent/achievements";

export default function Achievements() {
  return (
    <PageShell crumbs={[{ label: "Achievements" }]} backdrop="research">
      <div className="mb-16 inline-block rotate-1 transition-transform duration-300 ease-out hover:rotate-0">
        <div className="border-4 border-black bg-primary-light p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)]">
          <Title />
        </div>
      </div>

      <section className="flex flex-col items-center py-8 text-center">
        <AchievementsCard />
        <h2 className="mb-4 text-2xl font-black uppercase tracking-widest">Still being dealt</h2>
        <p className="mb-10 max-w-md text-sm font-bold uppercase leading-relaxed tracking-widest opacity-70">
          Milestones are being collected for this hand. Meanwhile, the rest of the deck is open.
        </p>
        <div className="flex flex-wrap justify-center gap-5">
          <Link href="/projects" className={cx(voucher, "bg-tertiary-green text-black")}>
            Projects
          </Link>
          <Link href="/research" className={cx(voucher, "bg-primary-light dark:bg-primary-dark")}>
            Research
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
