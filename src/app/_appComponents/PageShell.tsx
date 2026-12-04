import Link from "next/link";
import type { ReactNode } from "react";

import SiteFooter from "./SiteFooter";
import TableBackdrop, { type BackdropVariant } from "./TableBackdrop";
import ThemeSwitch from "./theme/ThemeSwitch";
import { cx, voucher } from "./ui";

type Crumb = { label: string; href?: string };

/**
 * Frame shared by every inner page: table backdrop, navigation with
 * breadcrumbs and the light switch, the page content and the footer.
 */
export default function PageShell({
  children,
  crumbs,
  backHref = "/",
  backLabel = "Home",
  backdrop = "research",
  wide = false,
}: {
  children: ReactNode;
  crumbs: Crumb[];
  backHref?: string;
  backLabel?: string;
  backdrop?: BackdropVariant;
  wide?: boolean;
}) {
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <TableBackdrop variant={backdrop} />

      <div
        className={cx(
          "relative z-10 mx-auto flex min-h-dvh w-full flex-col px-4 pb-10 pt-8 md:px-10 md:pt-12",
          wide ? "max-w-[1600px] 2xl:px-24" : "max-w-6xl",
        )}
      >
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-5">
            <Link href={backHref} className={cx(voucher, "bg-primary-light px-4 dark:bg-primary-dark")}>
              <span aria-hidden="true">←</span> {backLabel}
            </Link>
            <ol className="hidden min-w-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.4em] opacity-60 sm:flex">
              {crumbs.map((crumb, index) => (
                <li key={crumb.label} className="flex min-w-0 items-center gap-2">
                  {index > 0 && <span aria-hidden="true">{"//"}</span>}
                  {crumb.href ? (
                    <Link href={crumb.href} className="hover:underline underline-offset-4">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="truncate">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <ThemeSwitch />
        </header>

        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
