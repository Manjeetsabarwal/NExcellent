import { createFileRoute } from "@tanstack/react-router";
import { NcplWorkspace } from "@/components/ncpl-workspace";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/admin/$section")({
  component: AdminWorkspacePage,
  head: () => ({ meta: getPageMeta("Admin Workspace", "Role-protected NCPL programme and application administration.") }),
});

function AdminWorkspacePage() {
  const { section } = Route.useParams();
  return <NcplWorkspace role="admin" section={section} />;
}
