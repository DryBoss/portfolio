/**
 * Shared class recipes so every "voucher" button, panel and chip behaves the
 * same across pages (hover lift, hard shadow, press-down).
 */

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Lift-on-hover physical button with a hard offset shadow. */
export const voucher =
  "inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-black uppercase tracking-[0.2em] border-2 border-black dark:border-white transition-[translate,box-shadow,background-color,color] duration-150 ease-out hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.15)] active:translate-x-0 active:translate-y-0 active:shadow-none cursor-pointer";

/** Same button, already lifted: used for primary calls to action. */
export const voucherRaised =
  "inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-black uppercase tracking-[0.2em] border-2 border-black transition-[translate,box-shadow] duration-150 ease-out shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[9px_9px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none cursor-pointer";

/** Small uppercase tag (technologies, metadata). */
export const tag =
  "inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest border-2 border-black/15 dark:border-white/20";

/** Section eyebrow label. */
export const eyebrow = "text-xs font-bold uppercase tracking-[0.3em] opacity-60";
