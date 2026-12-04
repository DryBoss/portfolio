import { site } from "@/lib/site";
import { cx, voucher, voucherRaised } from "@/app/_appComponents/ui";
import CopyEmailButton from "./copyEmail";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Intro() {
  return (
    <div className="max-w-3xl p-2 text-primary-dark dark:text-primary-light md:p-6">
      {/* HEADING */}
      <div className="mb-6 flex flex-wrap items-end gap-x-5 gap-y-3">
        <h1 className="animate-slide-in-left text-4xl font-black uppercase leading-[0.8] tracking-widest [animation-delay:200ms] md:text-6xl">
          {site.name}
        </h1>
        <span className="animate-fade-in mb-1 inline-block -rotate-3 border-2 border-black bg-tertiary-green px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.25em] text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] [animation-delay:700ms]">
          aka {site.handle}
        </span>
      </div>

      {/* SUB-HEADING */}
      <div className="relative mb-10">
        <div className="absolute -left-4 bottom-0 top-0 w-1 bg-tertiary-green" />
        <p className="pl-4 text-lg font-black uppercase leading-none tracking-widest md:text-xl">
          {site.role} <br />
          <span className="text-sm tracking-widest opacity-70 md:text-lg">
            & {site.secondaryRole}
          </span>
        </p>
      </div>

      {/* DESCRIPTION */}
      <p className="mb-12 max-w-xl text-sm font-bold uppercase leading-relaxed tracking-wider opacity-80 md:text-base">
        Exploring technology with curiosity. Focused on{" "}
        <span className="border-b-2 border-black bg-black/5 px-1 dark:border-white dark:bg-white/10">
          web apps
        </span>
        ,{" "}
        <span className="border-b-2 border-black bg-black/5 px-1 dark:border-white dark:bg-white/10">
          machine learning
        </span>
        , and{" "}
        <span className="text-[#5f3f9e] underline decoration-2 underline-offset-4 dark:text-[#c4aef0]">
          quantum computing
        </span>
        .
      </p>

      {/* VOUCHER ACTION GROUP */}
      <div className="space-y-8">
        <ul className="flex flex-wrap gap-4" aria-label="Contact and profiles">
          <li>
            <a href={site.links.linkedin} {...external} className={cx(voucher, "bg-tertiary-blue/20")}>
              LinkedIn
            </a>
          </li>
          <li>
            <a
              href={site.links.github}
              {...external}
              className={cx(voucher, "bg-black text-white dark:bg-white dark:text-black")}
            >
              GitHub
            </a>
          </li>
          <li>
            <a href={site.links.researchgate} {...external} className={cx(voucher, "bg-primary-green/20")}>
              ResearchGate
            </a>
          </li>
          <li className="inline-flex">
            <a href={`mailto:${site.email}`} className={cx(voucher, "bg-tertiary-red/20")}>
              Mail
            </a>
            <CopyEmailButton email={site.email} />
          </li>
        </ul>

        {/* Highlighted voucher: resume */}
        <div className="border-t-2 border-dashed border-black/10 pt-6 dark:border-white/10">
          <a
            href={site.resumePath}
            {...external}
            className={cx(voucherRaised, "ml-1 scale-110 bg-tertiary-green px-6 text-black")}
          >
            Get Resume
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
