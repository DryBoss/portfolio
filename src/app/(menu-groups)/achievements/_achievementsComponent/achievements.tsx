import { HourglassIcon } from "@/app/_appComponents/icons";
import { cardFace, cx } from "@/app/_appComponents/ui";

/** An hourglass card that keeps flipping over: the hand isn't dealt yet. */
export default function AchievementsCard() {
  return (
    <div
      aria-hidden="true"
      className={cx(cardFace, "animate-card-flip my-12 flex h-45 w-36 origin-center items-center justify-center p-3")}
    >
      <HourglassIcon className="h-20 w-20" />
    </div>
  );
}
