"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Suit from "./Suit";
import { cx } from "./ui";

const ITEMS = [
  { href: "/projects", label: "Projects", suit: "♣", tone: "text-card-black" },
  { href: "/research", label: "Research", suit: "♥", tone: "text-card-red" },
] as const;

/** Section tabs: the current section is the card picked up off the table. */
export default function SiteNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-1.5 sm:gap-2">
        {ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "inline-flex min-h-10 items-center gap-2 border-2 px-3 text-[11px] font-bold uppercase leading-none tracking-[0.14em] transition-[translate,box-shadow,border-color] duration-150 ease-out md:text-xs",
                  active
                    ? "card-face -translate-y-0.5 rounded-md border-black shadow-[3px_3px_0_0_var(--table-shade)]"
                    : "rounded-md border-transparent hover:-translate-y-0.5 hover:border-edge hover:shadow-[3px_3px_0_0_var(--shade)]",
                )}
              >
                <Suit suit={item.suit} className={cx("h-3", active && item.tone)} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
