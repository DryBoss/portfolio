import ProjectIcon from "@/app/_appComponents/ProjectIcon";
import Suit from "@/app/_appComponents/Suit";
import { cardFace, cx } from "@/app/_appComponents/ui";

/** Research interests, dealt as a hand of three cards. */
const fields = [
  { label: "Machine Learning", suit: "♣", color: "#38ad5f", icon: "ml", tilt: "-rotate-3" },
  { label: "Data Science", suit: "♦", color: "#d58c70", icon: "data", tilt: "rotate-1" },
  { label: "Quantum Computing", suit: "♥", color: "#8f6fc4", icon: "quantum", tilt: "-rotate-1" },
] as const;

function Corner({ suit, flipped = false }: { suit: string; flipped?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx("absolute flex flex-col items-center", flipped ? "bottom-3 right-3 rotate-180" : "left-3 top-3")}
    >
      <Suit suit={suit} className="h-3.5" />
    </span>
  );
}

export default function Field() {
  return (
    <ul className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:max-w-3xl">
      {fields.map((field, index) => (
        <li
          key={field.label}
          className={cx("animate-deal-in transition-[rotate,translate] duration-300 ease-out hover:-translate-y-2 hover:rotate-0", field.tilt)}
          style={{ animationDelay: `${150 + index * 110}ms` }}
        >
          <div
            className={cx(cardFace, "relative flex aspect-[5/7] flex-col items-center justify-between overflow-hidden p-5 max-sm:aspect-auto max-sm:min-h-56")}
            style={{ color: field.color }}
          >
            <Corner suit={field.suit} />
            <Corner suit={field.suit} flipped />

            <span aria-hidden="true" className="relative mt-6 flex flex-1 items-center justify-center">
              <Suit suit={field.suit} className="absolute h-32 opacity-15" />
              <ProjectIcon type={field.icon} categories={[]} className="relative h-14 w-14" />
            </span>

            <span className="mb-3 text-center text-base font-bold uppercase leading-tight tracking-[0.1em] text-card-black md:text-lg">
              {field.label}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
