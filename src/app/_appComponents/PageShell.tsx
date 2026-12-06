import type { ReactNode } from "react";

import SectionBackdrop from "./SectionBackdrop";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/**
 * Frame shared by every inner page (it is the layout of the section routes, so
 * the header stays put while pages load): table backdrop, header, the page
 * itself and the footer.
 */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <SectionBackdrop />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1400px] flex-col px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 md:px-10 md:pt-8">
        <SiteHeader />
        {/* On phones the ceiling light hangs over the top of the page: start
            the content below it. */}
        <main id="main" tabIndex={-1} className="flex-1 pt-24 outline-none sm:pt-12 md:pt-16">
          {children}
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
