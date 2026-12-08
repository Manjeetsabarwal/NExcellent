import { createFileRoute } from "@tanstack/react-router";
import { NcplWorkspace } from "@/components/ncpl-workspace";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/instructor/$section")({
  component: InstructorWorkspacePage,
  head: () => ({ meta: getPageMeta("Instructor Workspace", "Role-protected NCPL course, schedule and student workspace.") }),
});

function InstructorWorkspacePage() {
  const { section } = Route.useParams();
  return <NcplWorkspace role="mentor" section={section} />;
}
