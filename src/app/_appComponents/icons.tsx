import { PIXEL_ICONS, type PixelIconName } from "@/lib/pixel-icons";

/**
 * Pixel-art icons (artwork in lib/pixel-icons.ts). All decorative
 * (aria-hidden); size them with a className, they draw in `currentColor`.
 * Non-square art is centred in the box it is given.
 */

type IconProps = { className?: string };

export function PixelIcon({ name, className }: IconProps & { name: PixelIconName }) {
  const { d, width, height } = PIXEL_ICONS[name];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      fill="currentColor"
      className={className}
      // Lets `h-3 w-auto` keep the art's proportions.
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <path d={d} />
    </svg>
  );
}

const icon = (name: PixelIconName) =>
  function Icon({ className }: IconProps) {
    return <PixelIcon name={name} className={className} />;
  };

/* Sections */
export const RocketIcon = icon("rocket");
export const FlaskIcon = icon("flask");
export const TrophyIcon = icon("trophy");
export const HourglassIcon = icon("hourglass");

/* Actions */
export const DownloadIcon = icon("download");
export const ArrowUpRightIcon = icon("arrowUpRight");
export const ArrowLeftIcon = icon("arrowLeft");
export const ArrowRightIcon = icon("arrowRight");
export const MailIcon = icon("mail");
export const CopyIcon = icon("copy");
export const CheckIcon = icon("check");
export const CloseIcon = icon("close");

/* Links */
export const CodeBracketsIcon = icon("brackets");
export const PageIcon = icon("page");
export const LinkIcon = icon("link");
export const PlayIcon = icon("triangleRight");

/** A chunky triangle for previous / next controls. */
export function ChevronIcon({ className, direction = "right" }: IconProps & { direction?: "left" | "right" }) {
  return <PixelIcon name={direction === "right" ? "triangleRight" : "triangleLeft"} className={className} />;
}
