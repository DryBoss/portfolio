import "server-only";
import { NextResponse } from "next/server";

/** Successful responses may be cached at the edge for a minute. */
export const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
};

/** Log the real cause server-side; give clients a clean, non-leaky 503. */
export function apiError(error: unknown) {
  console.error(
    "[api]",
    error instanceof Error ? `${error.name}: ${error.message}` : String(error),
  );
  return NextResponse.json(
    { message: "The deck is unavailable right now. Please try again shortly." },
    { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "30" } },
  );
}
