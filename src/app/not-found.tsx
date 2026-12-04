import type { Metadata } from "next";
import Link from "next/link";

import CardBack from "./_appComponents/CardBack";
import TableBackdrop from "./_appComponents/TableBackdrop";
import ThemeSwitch from "./_appComponents/theme/ThemeSwitch";
import { cx, voucher, voucherRaised } from "./_appComponents/ui";

export const metadata: Metadata = {
  title: "Card not found",
  description: "This card isn't in the deck.",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <TableBackdrop variant="research" />

      <div className="relative z-10 flex justify-end p-4 md:p-8">
        <ThemeSwitch />
      </div>

      <main
        id="main"
        tabIndex={-1}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center outline-none"
      >
        {/* The "hand": a face-down card and the one that wasn't there */}
        <div aria-hidden="true" className="relative mb-14 flex h-60 items-center justify-center">
          <CardBack className="animate-rise-in absolute h-56 w-40 -translate-x-16 -rotate-12 [animation-delay:150ms]" />
          <div className="animate-rise-in relative flex h-60 w-44 translate-x-10 rotate-6 flex-col justify-between rounded-lg border-[3px] border-black bg-card-white p-3 text-card-red shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] [animation-delay:350ms] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.15)]">
            <span className="text-left text-sm font-black leading-none">
              4<br />♥
            </span>
            <span className="text-6xl font-black italic leading-none tracking-widest">404</span>
            <span className="rotate-180 text-left text-sm font-black leading-none">
              4<br />♥
            </span>
          </div>
        </div>

        <h1 className="mb-4 text-2xl font-black uppercase tracking-widest md:text-4xl">
          This card isn&apos;t in the deck
        </h1>
        <p className="mb-12 max-w-md text-sm font-bold uppercase leading-relaxed tracking-widest opacity-70">
          The page you&apos;re looking for was discarded, or it was never dealt at all.
        </p>

        <div className="flex flex-wrap justify-center gap-5 rounded-xl border-2 border-dashed border-black/10 p-4 dark:border-white/10">
          <Link href="/" className={cx(voucherRaised, "bg-tertiary-green text-black")}>
            Back to home
          </Link>
          <Link href="/projects" className={cx(voucher, "bg-primary-light dark:bg-primary-dark")}>
            Browse projects
          </Link>
        </div>
      </main>
    </div>
  );
}
