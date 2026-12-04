"use client";

import Misdeal from "./_appComponents/Misdeal";

export default function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Misdeal error={error} retry={retry} />
    </main>
  );
}
