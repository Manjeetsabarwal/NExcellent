import { createFileRoute } from "@tanstack/react-router";
import { NcplWorkspace } from "@/components/ncpl-workspace";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/mentor/$section")({
  component: MentorWorkspacePage,
  head: () => ({ meta: getPageMeta("Mentor Workspace", "Role-protected NCPL student progress and activity review workspace.") }),
});

function MentorWorkspacePage() {
  const { section } = Route.useParams();
  return <NcplWorkspace role="mentor" section={section} />;
}
