"use client";

/**
 * An inline script that runs during HTML parsing (server render) but is inert
 * if React ever renders it on the client (e.g. while recovering from an
 * error), which avoids React's "script tag inside a component" warning.
 * Pattern from the Next.js "Preventing flash before hydration" guide.
 */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
