import { getProjectBySlug, settle, type ProjectPageData } from "@/lib/data";
import ProjectModal from "../../_projectsComponent/projectModal";

/**
 * Opening a project from the grid intercepts /projects/[name] and shows it in
 * a modal over the deck. Visiting the URL directly (or refreshing) renders
 * the full page from ../../[name]/page.tsx instead.
 */
export default async function InterceptedProject({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const { data } = await settle<ProjectPageData | null>(() => getProjectBySlug(name), null);
  return <ProjectModal data={data} />;
}
