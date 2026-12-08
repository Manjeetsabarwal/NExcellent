import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, isLocalDemoUser, isSameOrigin, json, requireUser } from "@/lib/server/postgres";
import { saveDemoTemplate } from "@/lib/server/learning-hub-demo";

const MAX_FILE_LENGTH = 5_600_000;
const supported = new Set(["student_name", "course_name", "issue_date", "institution", "academic_session"]);
type Placement = { field: string; page: number; x: number; y: number; fontSize: number };

export const Route = createFileRoute("/api/pdf-templates")({
  server: { handlers: {
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["admin"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as Record<string, unknown> | null;
      const type = body?.documentType === "acceptance" || body?.documentType === "certificate" ? body.documentType : "";
      const programmeId = typeof body?.programmeId === "string" && body.programmeId ? body.programmeId : null;
      const fileName = typeof body?.fileName === "string" ? body.fileName.replace(/[\\/<>:"|?*\u0000-\u001f]/g, "_").slice(-120) : "";
      const contentBase64 = typeof body?.base64 === "string" ? body.base64 : "";
      const placements = Array.isArray(body?.placements) ? body.placements as Placement[] : [];
      const validPlacements = placements.length > 0 && placements.length <= 30 && placements.every((item) => item && supported.has(item.field) && Number.isInteger(item.page) && item.page >= 0 && item.page < 30 && [item.x,item.y].every((n) => typeof n === "number" && n >= 0 && n <= 1) && typeof item.fontSize === "number" && item.fontSize >= 7 && item.fontSize <= 36);
      if (!type || (programmeId && !/^[0-9a-f-]{36}$/i.test(programmeId)) || !fileName.toLowerCase().endsWith(".pdf") || contentBase64.length > MAX_FILE_LENGTH || !/^JVBERi0[A-Za-z0-9+/]+={0,2}$/.test(contentBase64) || !validPlacements) return json({ error: "Upload a valid PDF (up to 4 MB), choose its document type, and place at least one supported student field." }, 400);
      if (isLocalDemoUser(user)) {
        saveDemoTemplate(type, { fileName, contentBase64, placements });
        return json({ ok: true, demo: true }, 201, { "Cache-Control": "private, no-store" });
      }
      try {
        await dbQuery("insert into pdf_templates(programme_id,document_type,file_name,content_base64,placements,updated_by) values($1,$2,$3,$4,$5::jsonb,$6)", [programmeId,type,fileName,contentBase64,JSON.stringify(placements),user.id]);
        return json({ ok: true }, 201, { "Cache-Control": "private, no-store" });
      } catch { return json({ error: "PDF template storage is unavailable. Run the updated PostgreSQL schema and try again." }, 503); }
    },
  } },
});
