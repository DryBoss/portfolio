import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import PageShell from "@/app/_appComponents/PageShell";
import { eyebrow } from "@/app/_appComponents/ui";
import {
  getProjectBySlug,
  getProjects,
  settle,
  type ProjectPageData,
  type ProjectSummary,
} from "@/lib/data";
import { site } from "@/lib/site";
import Gallery from "../_projectsComponent/gallery";
import {
  CategoryBadges,
  Description,
  ProjectLinks,
  ProjectPager,
  SuitIndex,
  TechTags,
} from "../_projectsComponent/projectDetail";

type Props = { params: Promise<{ name: string }> };

// Every known project is prerendered at build time; new ones render on first
// visit. All of them refresh in the background at most once a minute.
export const revalidate = 60;

export async function generateStaticParams() {
  const { data } = await settle<ProjectSummary[]>(getProjects, []);
  return data.map((project) => ({ name: project.slug }));
}

function loadProject(slug: string) {
  return settle<ProjectPageData | null>(() => getProjectBySlug(slug), null);
}

/** First ~155 characters of the description, cut on a word boundary. */
function summarize(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.lastIndexOf(" ", max - 1);
  return `${flat.slice(0, cut > 0 ? cut : max - 1).trimEnd()}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const { data } = await loadProject(name);
  if (!data) return { title: "Card not found" };

  const { project } = data;
  const description =
    summarize(project.description) || `${project.name}, a project by ${site.name} (${site.handle}).`;
  const url = `/projects/${project.slug}`;

  return {
    title: project.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: `${site.handle} · ${site.name}`,
      title: project.name,
      description,
      url,
    },
    twitter: { card: "summary_large_image", title: project.name, description },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { name } = await params;
  const { data } = await loadProject(name);
  if (!data) notFound();

  const { project, previous, next } = data;

  // Old-style or differently-cased links land on the one canonical URL.
  if (project.slug !== name) permanentRedirect(`/projects/${project.slug}`);

  return (
    <PageShell
      crumbs={[{ label: "Projects", href: "/projects" }, { label: project.name }]}
      backHref="/projects"
      backLabel="Back to deck"
      backdrop="projects"
    >
      <article className="animate-rise-in">
        {/* HEADER: a thick placard */}
        <header className="mb-14 border-l-8 border-black bg-black/[0.02] py-4 pl-6 dark:border-white dark:bg-white/[0.02] md:pl-8">
          <div className="mb-5 flex flex-wrap items-center gap-4">
            <SuitIndex rank={project.rank} categories={project.categories} />
            <CategoryBadges categories={project.categories} />
          </div>
          <h1 className="mb-6 text-4xl font-black uppercase leading-none tracking-tight [overflow-wrap:anywhere] md:text-7xl">
            {project.name}
          </h1>
          <TechTags technologies={project.technologies} solid />
        </header>

        {/* MEDIA: the master card */}
        <section aria-label="Screenshots" className="relative mb-20">
          <Gallery
            key={project.slug}
            images={project.images}
            name={project.name}
            preloadFirst
            sizes="(min-width: 1152px) 1088px, 94vw"
          />
          <div aria-hidden="true" className="pointer-events-none absolute -right-3 -top-3 h-8 w-8 rotate-45 bg-black dark:bg-white" />
        </section>

        {/* INFO */}
        <div className="mb-20 grid gap-16 lg:grid-cols-3">
          <section aria-labelledby="documentation" className="lg:col-span-2">
            <div className="mb-8 flex items-center gap-4">
              <h2 id="documentation" className={eyebrow}>
                Documentation
              </h2>
              <div className="h-px flex-grow bg-black/15 dark:bg-white/15" />
            </div>
            <Description text={project.description} className="text-lg font-medium opacity-90 md:text-xl" />
          </section>

          <aside aria-labelledby="external-access" className="flex flex-col gap-4">
            <h2 id="external-access" className={`${eyebrow} mb-4`}>
              External_Access
            </h2>
            <ProjectLinks links={project.links} layout="column" />
          </aside>
        </div>

        <ProjectPager previous={previous} next={next} />
      </article>
    </PageShell>
  );
}
