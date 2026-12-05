"use client";

import Misdeal from "@/app/_appComponents/Misdeal";

/** Errors in a section keep the site header, so there is always a way out. */
export default function SectionError({ error, retry }: { error: unknown; retry: () => void }) {
  return <Misdeal error={error} retry={retry} size="section" />;
}
