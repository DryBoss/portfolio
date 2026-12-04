import type { MetadataRoute } from "next";
import { getProjects, settle, type ProjectSummary } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

// Regenerated hourly so new projects get listed.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The sitemap must always render, even if the database is unreachable.
  const { data: projects } = await settle<ProjectSummary[]>(getProjects, [], { neverThrow: true });

  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/projects"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/research"), changeFrequency: "monthly", priority: 0.7 },
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
