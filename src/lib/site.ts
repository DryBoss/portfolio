/**
 * Single source of truth for the site's identity, contact links and
 * absolute URL. Everything that renders a name, a social link or needs a
 * fully-qualified URL (metadata, sitemap, OG images, JSON-LD) reads from here.
 */

function resolveSiteUrl(): URL {
  // 1. Explicit override, e.g. a custom domain.
  // 2. Vercel's production domain (system env var, available at build + runtime).
  // 3. Local development.
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL &&
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
    `http://localhost:${process.env.PORT ?? 3000}`,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return new URL(candidate);
    } catch {
      // Malformed value: try the next candidate instead of crashing the build.
    }
  }
  return new URL("http://localhost:3000");
}

export const site = {
  name: "Taiham",
  handle: "DryBoss",
  role: "Full Stack Developer",
  secondaryRole: "Machine Learning Engineer",
  description:
    "Explore the portfolio of Taiham AKA DryBoss, a passionate developer and researcher skilled in web development, machine learning, quantum computing and open-source innovation. Discover projects, research, and creative work all in one place.",
  email: "taihamm.cu@gmail.com",
  resumePath: "/resume",
  url: resolveSiteUrl(),
  links: {
    linkedin: "https://linkedin.com/in/taiham",
    github: "https://github.com/DryBoss",
    researchgate: "https://www.researchgate.net/profile/Abu-Saiman-Taiham",
  },
} as const;

export function absoluteUrl(path = "/"): string {
  return new URL(path, site.url).toString();
}
