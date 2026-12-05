import PageShell from "@/app/_appComponents/PageShell";

/** Projects, research and achievements share one frame (header, footer). */
export default function SectionsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <PageShell>{children}</PageShell>;
}
