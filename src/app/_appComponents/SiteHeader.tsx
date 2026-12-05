import Logo from "./Logo";
import SiteNav from "./SiteNav";

/**
 * Top bar of every inner page: the mark and the section tabs, on the left.
 * The right-hand corner is left free for the ceiling light hanging there.
 */
export default function SiteHeader() {
  return (
    <header className="flex items-center gap-3 sm:gap-8">
      <Logo />
      <SiteNav />
    </header>
  );
}
