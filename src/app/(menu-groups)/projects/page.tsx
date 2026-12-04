import PageShell from "@/app/_appComponents/PageShell";
import { getProjects, settle, type ProjectSummary } from "@/lib/data";
import ProjectBoard from "./_projectsComponent/projects";
import Title from "./_projectsComponent/title";

// Statically rendered, refreshed in the background at most once a minute.
export const revalidate = 60;

export default async function ProjectsPage() {
  const { data: projects, ok } = await settle<ProjectSummary[]>(getProjects, []);

  return (
    <PageShell crumbs={[{ label: "Projects" }]} backdrop="projects" wide>
      {/* Header placard */}
      <div className="mb-8 inline-block rotate-1 transition-transform duration-300 ease-out hover:rotate-0">
        <div className="border-4 border-black bg-primary-light p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)]">
          <Title />
        </div>
      </div>

      <p className="max-w-2xl text-sm font-bold uppercase leading-relaxed tracking-widest opacity-70">
        Every card is something built. Filter the deck by suit, or pick a card to
        inspect it.
      </p>

      <ProjectBoard projects={projects} available={ok} />
    </PageShell>
  );
}
