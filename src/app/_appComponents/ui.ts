/**
 * Shared class recipes, so every button, panel, card and tag behaves the same
 * across pages. Colours come from the theme tokens in globals.css (`table`,
 * `ink`, `edge`, `--shade`), which also adapt automatically on a card face.
 */

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/* ---------------------------------------------------------------------------
 * Buttons: chunky, pressable game buttons. They sit up on a hard shadow, lift
 * a little on hover and sink into the shadow when pressed.
 * ------------------------------------------------------------------------ */

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 border-2 font-bold uppercase leading-none tracking-[0.14em] whitespace-nowrap select-none cursor-pointer transition-[translate,box-shadow,background-color,color] duration-150 ease-out disabled:pointer-events-none disabled:opacity-60";

const PRESSABLE =
  "shadow-[4px_4px_0_0_var(--shade)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--shade)] active:translate-x-1 active:translate-y-1 active:shadow-none";

const BUTTON_SIZES = {
  sm: "min-h-9 px-3 py-2 text-[11px]",
  md: "min-h-11 px-4 py-2.5 text-xs",
  lg: "min-h-12 px-6 py-3.5 text-sm",
} as const;

const BUTTON_TONES = {
  /** The main call to action. */
  green: "border-black bg-tertiary-green text-black",
  /** Solid ink: strong secondary action. */
  ink: "border-edge bg-ink text-table",
  /** Same colour as the surface it sits on. */
  paper: "border-edge bg-table text-ink",
  red: "border-black bg-card-red text-white",
} as const;

const ICON_BUTTON_SIZES = {
  md: "h-10 w-10",
  lg: "h-12 w-12",
} as const;

export type ButtonTone = keyof typeof BUTTON_TONES;
export type ButtonSize = keyof typeof BUTTON_SIZES;

/*
 * `className` is for layout (width, margins, `group`), never for overriding
 * the recipe's own padding or alignment: when two utilities set the same
 * property, stylesheet order wins, not the order of the class names.
 */

export function button({
  tone = "paper",
  size = "md",
  className,
}: { tone?: ButtonTone; size?: ButtonSize; className?: string } = {}): string {
  return cx(BUTTON_BASE, BUTTON_SIZES[size], BUTTON_TONES[tone], PRESSABLE, className);
}

/** A square, icon-only button (arrows, copy). */
export function iconButton({
  tone = "paper",
  size = "md",
  className,
}: { tone?: ButtonTone; size?: keyof typeof ICON_BUTTON_SIZES; className?: string } = {}): string {
  return cx(BUTTON_BASE, ICON_BUTTON_SIZES[size], "shrink-0 text-sm", BUTTON_TONES[tone], PRESSABLE, className);
}

/* ---------------------------------------------------------------------------
 * Surfaces
 * ------------------------------------------------------------------------ */

/** A raised panel lying on the table. */
export const panel = "border-[3px] border-edge bg-table shadow-[8px_8px_0_0_var(--shade)]";

/** The big one: the intro card on the home page. */
export const panelRaised = "border-[3px] border-edge bg-table shadow-[12px_12px_0_0_var(--shade)]";

/**
 * A playing card: light card stock with dark ink, whatever the lights.
 * Everything printed on it (tags, buttons) picks up the card's colours.
 */
export const cardFace =
  "card-face rounded-xl border-[3px] border-black shadow-[6px_6px_0_0_var(--table-shade)]";

/** A card held up off the table (featured card, the 404 card). */
export const cardFaceRaised =
  "card-face rounded-xl border-[3px] border-black shadow-[10px_10px_0_0_var(--table-shade)]";

/* ---------------------------------------------------------------------------
 * Type
 * ------------------------------------------------------------------------ */

/** Small uppercase label above a section or a group of controls. */
export const eyebrow = "text-[11px] font-bold uppercase tracking-[0.2em] opacity-80";

/** Section heading inside a page. */
export const sectionTitle = "text-xl font-bold uppercase tracking-[0.12em] md:text-2xl";

/** Technology / metadata tag. */
export const tag =
  "inline-flex items-center border-2 border-ink/20 px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-[0.12em] md:text-[11px]";

/** A slapped-on sticker, e.g. "aka DryBoss" or "Top pick". */
export const sticker =
  "inline-flex items-center gap-1.5 border-2 border-black px-2 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.18em] text-black shadow-[3px_3px_0_0_var(--shade)]";
