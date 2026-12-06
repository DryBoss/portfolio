import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { ArrowLeftIcon } from "@/app/_appComponents/icons";
import { button, cx, eyebrow } from "@/app/_appComponents/ui";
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
  ProjectFacts,
  ProjectPager,
  SuitIndex,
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
    <article className="animate-rise-in">
      <Link href="/projects" className={button({ size: "sm" })}>
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All projects
      </Link>

      <header className="mb-10 mt-10">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <SuitIndex rank={project.rank} categories={project.categories} />
          <CategoryBadges categories={project.categories} />
        </div>
        <h1 className="max-w-[32ch] text-3xl font-normal uppercase leading-[1.2] tracking-[0.05em] text-balance [overflow-wrap:anywhere] md:text-5xl lg:text-6xl">
          {project.name}
        </h1>
      </header>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-16">
        <div className="min-w-0">
          <section aria-label="Screenshots" className="mb-14">
            <Gallery
              key={project.slug}
              images={project.images}
              name={project.name}
              preloadFirst
              sizes="(min-width: 1400px) 960px, (min-width: 1024px) 66vw, 92vw"
            />
          </section>

          <section aria-labelledby="about">
            <h2 id="about" className={cx(eyebrow, "mb-5")}>
              About this project
            </h2>
            <Description text={project.description} className="text-lg md:text-xl" />
          </section>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <ProjectFacts links={project.links} technologies={project.technologies} />
        </aside>
      </div>

      <div className="mt-20">
        <ProjectPager previous={previous} next={next} />
      </div>
    </article>
  );
}
