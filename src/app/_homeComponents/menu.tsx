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
} from "react";

import { isTypingTarget } from "@/app/_appComponents/SiteEffects";
import { cx } from "@/app/_appComponents/ui";

const menuItems = [
  {
    title: "projects",
    route: "/projects",
    shortcut: "p",
    rotation: -8,
    lift: 15,
    suit: "♣",
    tone: "text-card-black",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className="h-10 w-10 md:h-12 md:w-12">
        <g transform="translate(4, 4)">
          <path
            fillRule="evenodd"
            d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 0 1 .75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 0 1 9.75 22.5a.75.75 0 0 1-.75-.75v-4.131A15.838 15.838 0 0 1 6.382 15H2.25a.75.75 0 0 1-.75-.75 6.75 6.75 0 0 1 7.815-6.666ZM15 6.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z"
            clipRule="evenodd"
          />
          <path d="M5.26 17.242a.75.75 0 1 0-.897-1.203 5.243 5.243 0 0 0-2.05 5.022.75.75 0 0 0 .625.627 5.243 5.243 0 0 0 5.022-2.051.75.75 0 1 0-1.202-.897 3.744 3.744 0 0 1-3.008 1.51c0-1.23.592-2.323 1.51-3.008Z" />
        </g>
      </svg>
    ),
  },
  {
    title: "research",
    route: "/research",
    shortcut: "r",
    rotation: 8,
    lift: 25,
    suit: "♥",
    tone: "text-card-red",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className="h-10 w-10 md:h-12 md:w-12">
        <path d="M23.8,25l-1.5-1.6C20.2,21,19,17.8,19,14.6c0-1.9,1-3.7,2.6-4.8c0.4-0.2,0.5-0.7,0.4-1.1C21.8,8.3,21.4,8,21,8H11 c-0.4,0-0.8,0.3-1,0.7c-0.1,0.4,0,0.9,0.4,1.1c1.6,1.1,2.6,2.9,2.6,4.8c0,3.2-1.2,6.3-3.3,8.8L8.2,25c-0.8,0.9-1,2.1-0.5,3.2 c0.5,1.1,1.5,1.8,2.7,1.8h11.1c1.2,0,2.2-0.7,2.7-1.8C24.8,27.1,24.6,25.9,23.8,25z M13.5,10h5c-1,1.3-1.5,2.9-1.5,4.6 c0,3.4,1.2,6.7,3.3,9.4h-8.5c2.1-2.7,3.3-6,3.3-9.4C15,12.9,14.5,11.3,13.5,10z" />
        <path d="M19,3c0.6,0,1-0.4,1-1V1c0-0.6-0.4-1-1-1s-1,0.4-1,1v1C18,2.6,18.4,3,19,3z" />
        <path d="M13,4c0.6,0,1-0.4,1-1V2c0-0.6-0.4-1-1-1s-1,0.4-1,1v1C12,3.6,12.4,4,13,4z" />
        <path d="M16,7c0.6,0,1-0.4,1-1V5c0-0.6-0.4-1-1-1s-1,0.4-1,1v1C15,6.6,15.4,7,16,7z" />
      </svg>
    ),
  },
];

const PLAY_MS = 450;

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
      className="fixed bottom-[-20px] left-1/2 z-50 flex -translate-x-1/2 items-end px-12 pb-[env(safe-area-inset-bottom)]"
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
                "group relative flex h-36 w-24 flex-col items-center justify-between rounded-lg border-[3px] border-black bg-card-white p-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-[translate,rotate,scale,box-shadow,opacity] duration-300 ease-out md:h-48 md:w-32",
                item.tone,
                isPicked
                  ? "relative z-20 -translate-y-[300px] rotate-0 scale-125 opacity-0"
                  : "translate-y-(--card-lift) rotate-(--card-rotate) hover:z-10 hover:-translate-y-16 hover:rotate-0 hover:scale-110 hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] focus-visible:z-10 focus-visible:-translate-y-16 focus-visible:rotate-0 focus-visible:scale-110",
              )}
            >
              {/* Corner suit accents */}
              <span aria-hidden="true" className="absolute left-1.5 top-1.5 select-none text-[10px] font-bold opacity-30">
                {item.suit}
              </span>
              <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 rotate-180 select-none text-[10px] font-bold opacity-30">
                {item.suit}
              </span>

              {/* Keyboard hint (desktop only) */}
              <kbd
                aria-hidden="true"
                className="absolute -right-2 -top-2 hidden h-5 w-5 items-center justify-center border-2 border-black bg-tertiary-green text-[10px] font-black uppercase text-black opacity-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-fine:flex"
              >
                {item.shortcut}
              </kbd>

              <span className="rounded-sm bg-black/5 px-1 text-[9px] font-black uppercase tracking-widest md:text-[12px]">
                {item.title}
              </span>

              <span className="flex flex-grow items-center justify-center transition-transform group-hover:scale-110">
                {item.icon}
              </span>

              <span
                aria-hidden="true"
                className="rotate-180 rounded-sm bg-black/5 px-1 text-[9px] font-black uppercase tracking-widest md:text-[12px]"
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
