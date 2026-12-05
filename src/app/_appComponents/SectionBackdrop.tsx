"use client";

import { usePathname } from "next/navigation";
import TableBackdrop from "./TableBackdrop";

/** Inner pages share one layout; each section keeps its own card outlines. */
export default function SectionBackdrop() {
  const pathname = usePathname();
  return <TableBackdrop variant={pathname.startsWith("/projects") ? "projects" : "research"} />;
}
