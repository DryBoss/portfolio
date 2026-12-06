"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import Suit from "@/app/_appComponents/Suit";
import { isTypingTarget } from "@/app/_appComponents/SiteEffects";
import { FlaskIcon, RocketIcon } from "@/app/_appComponents/icons";
import { cardFace, cx } from "@/app/_appComponents/ui";
import { playCardSound } from "@/app/_appComponents/card-sounds";

type HandCard = {
  title: string;
  route: string;
  shortcut: string;
  rotation: number;
  lift: number;
  suit: string;
  tone: string;
  icon: ReactNode;
};

const iconClass = "h-10 w-10 md:h-12 md:w-12";

const menuItems: HandCard[] = [
  {
    title: "Projects",
    route: "/projects",
    shortcut: "p",
    rotation: -8,
    lift: 15,
    suit: "♣",
    tone: "text-card-black",
    icon: <RocketIcon className={iconClass} />,
  },
  {
    title: "Research",
    route: "/research",
    shortcut: "r",
    rotation: 8,
    lift: 25,
    suit: "♥",
    tone: "text-card-red",
    icon: <FlaskIcon className={iconClass} />,
  },
];

const PLAY_MS = 450;

/** The hand of navigation cards at the bottom of the home page. */
export default function Menu() {
  const router = useRouter();
  const [picked, setPicked] = useState<number | null>(null);
  const pickedRef = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // If the page is ever kept alive in the background (React <Activity>, e.g.
  // with Cache Components), put the played card back in the hand on hide.
  useLayoutEffect(
    () => () => {
      pickedRef.current = false;
      setPicked(null);
    },
    [],
  );

  /** Play the card (fly-up animation), then navigate. */
  const play = useCallback(
    (index: number) => {
      if (pickedRef.current) return;
      const { route } = menuItems[index];
      playCardSound("deal");

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(route);
        return;
      }

      pickedRef.current = true;
      setPicked(index);
      timer.current = window.setTimeout(() => {
        router.push(route);
        // If navigation is slow or cancelled, let the hand be played again.
        timer.current = window.setTimeout(() => {
          pickedRef.current = false;
          setPicked(null);
        }, 2000);
      }, PLAY_MS);
    },
    [router],
  );

  // Keyboard shortcuts: P → projects, R → research.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      const index = menuItems.findIndex((item) => item.shortcut === event.key.toLowerCase());
      if (index === -1) return;
      event.preventDefault();
      play(index);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [play]);

  return (
    <nav
      aria-label="Main"
      className="fixed bottom-[calc(env(safe-area-inset-bottom)-44px)] left-1/2 z-50 flex -translate-x-1/2 items-end px-12 md:bottom-[calc(env(safe-area-inset-bottom)-20px)] md:short:bottom-[calc(env(safe-area-inset-bottom)-72px)]"
    >
      {menuItems.map((item, index) => {
        const isEven = index % 2 === 0;
        const isPicked = picked === index;

        return (
          <div
            key={item.title}
            className="animate-hand-in -ml-8 first:ml-0"
            style={
              {
                animationDelay: `${500 + 150 * index}ms`,
                "--hand-from": `${isEven ? -20 : 20}deg`,
              } as CSSProperties
            }
          >
            <Link
              href={item.route}
              aria-keyshortcuts={item.shortcut.toUpperCase()}
              // Plain left-clicks play the card first; ctrl/cmd/middle clicks
              // still open a new tab as usual (onNavigate doesn't fire for them).
              onNavigate={(event) => {
                event.preventDefault();
                play(index);
              }}
              style={
                {
                  "--card-rotate": `${item.rotation}deg`,
                  "--card-lift": `${item.lift}px`,
                } as CSSProperties
              }
              className={cx(
                cardFace,
                "group relative flex h-36 w-24 flex-col items-center justify-between p-3 transition-[translate,rotate,scale,box-shadow,opacity] duration-300 ease-out md:h-48 md:w-32",
                isPicked
                  ? "relative z-20 -translate-y-[300px] rotate-0 scale-125 opacity-0"
                  : "translate-y-(--card-lift) rotate-(--card-rotate) hover:z-10 hover:-translate-y-16 hover:rotate-0 hover:scale-110 hover:shadow-[12px_12px_0_0_var(--table-shade)] focus-visible:z-10 focus-visible:-translate-y-16 focus-visible:rotate-0 focus-visible:scale-110",
              )}
            >
              {/* Corner indices */}
              <Suit suit={item.suit} className={cx("absolute left-2 top-2 h-2.5", item.tone)} />
              <Suit suit={item.suit} className={cx("absolute bottom-2 right-2 h-2.5 rotate-180", item.tone)} />

              {/* Keyboard hint (desktop only) */}
              <kbd
                aria-hidden="true"
                className="absolute -right-2 -top-2 hidden h-6 w-6 items-center justify-center border-2 border-black bg-tertiary-green text-[11px] font-bold uppercase text-black opacity-0 shadow-[2px_2px_0_0_#000] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-fine:flex"
              >
                {item.shortcut}
              </kbd>

              <span className={cx("mt-1 text-[10px] font-bold uppercase tracking-[0.14em] md:text-xs", item.tone)}>
                {item.title}
              </span>

              <span className={cx("flex flex-grow items-center justify-center transition-transform group-hover:scale-110", item.tone)}>
                {item.icon}
              </span>

              <span
                aria-hidden="true"
                className={cx("mb-1 rotate-180 text-[10px] font-bold uppercase tracking-[0.14em] md:text-xs", item.tone)}
              >
                {item.title}
              </span>
            </Link>
          </div>
        );
      })}
    </nav>
  );
}
