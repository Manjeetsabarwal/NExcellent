import { createFileRoute } from "@tanstack/react-router";
import { NcplWorkspace } from "@/components/ncpl-workspace";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/student/$section")({
  component: StudentWorkspacePage,
  head: () => ({ meta: getPageMeta("Student Workspace", "Secure NCPL student internship and learning workspace.") }),
});

function StudentWorkspacePage() {
  const { section } = Route.useParams();
  return <NcplWorkspace role="student" section={section} />;
}
