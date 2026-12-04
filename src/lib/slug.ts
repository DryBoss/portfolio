/**
 * URL slugs for project names.
 *
 * The old approach turned "AI-Powered Chat" into "ai-powered-chat" and then
 * tried to rebuild the exact database name from the slug ("Ai Powered Chat"),
 * which silently 404'd for any name with acronyms, punctuation or lowercase
 * words. Instead we compare *keys*: both the slug from the URL and every
 * project name are reduced to bare lowercase alphanumerics before matching.
 * That also keeps every URL that was ever shared working.
 */

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function slugKey(input: string): string {
  return slugify(input).replace(/-/g, "");
}

export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    // Already decoded, or a malformed escape like "100%": use it as-is.
    return value;
  }
}

export function matchesSlug(name: string, slug: string): boolean {
  const key = slugKey(safeDecode(slug));
  return key.length > 0 && slugKey(name) === key;
}
