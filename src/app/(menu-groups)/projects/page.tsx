import PageTitle from "@/app/_appComponents/PageTitle";
import { RocketIcon } from "@/app/_appComponents/icons";
import { getDeck, settle, type DeckProject } from "@/lib/data";
import ProjectBoard from "./_projectsComponent/projects";

// Statically rendered, refreshed in the background at most once a minute.
export const revalidate = 60;

export default async function ProjectsPage() {
  const { data: projects, ok } = await settle<DeckProject[]>(getDeck, []);

  return (
    <>
      <PageTitle
        title="Projects"
        suit="♣"
        icon={<RocketIcon className="h-full w-full" />}
        lead="Every card is something I've built. Filter the deck by suit, or pick a card to see the details: screenshots, the stack behind it and where to try it."
      />
      <ProjectBoard projects={projects} available={ok} />
    </>
  );
}
