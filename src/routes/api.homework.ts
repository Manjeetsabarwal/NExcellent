import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, isLocalDemoUser, isSameOrigin, json, requireUser } from "@/lib/server/postgres";
import { saveDemoHomework } from "@/lib/server/learning-hub-demo";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const fileTypes = new Set(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.openxmlformats-officedocument.presentationml.presentation"]);

export const Route = createFileRoute("/api/homework")({
  server: { handlers: {
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["student"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as Record<string, unknown> | null;
      const programmeId = typeof body?.programmeId === "string" ? body.programmeId : "";
      const title = typeof body?.title === "string" ? body.title.trim() : "";
      const fileName = typeof body?.fileName === "string" ? body.fileName.replace(/[\\/<>:"|?*\u0000-\u001f]/g, "_").slice(-120) : "";
      const mimeType = typeof body?.mimeType === "string" ? body.mimeType : "";
      const base64 = typeof body?.base64 === "string" ? body.base64 : "";
      const extension = fileName.toLowerCase().split(".").pop();
      const extensionTypes: Record<string, string> = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation" };
      const decodedBytes = Math.floor(base64.length * 3 / 4);
      if (!/^[0-9a-f-]{36}$/i.test(programmeId) || title.length < 2 || title.length > 160 || !fileName || !extension || extensionTypes[extension] !== mimeType || !fileTypes.has(mimeType) || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || decodedBytes < 8 || decodedBytes > MAX_FILE_BYTES) {
        return json({ error: "Upload a PDF, DOCX, XLSX or PPTX file up to 4 MB and add a homework title." }, 400);
      }
      if (isLocalDemoUser(user)) {
        const item = saveDemoHomework(user.id, { programmeId, title, fileName, mimeType, base64 });
        return json(item, 201, { "Cache-Control": "private, no-store" });
      }
      try {
        const rows = await dbQuery(`insert into homework_submissions(student_id,programme_id,title,file_name,mime_type,content_base64)
          select $1,p.id,$3,$4,$5,$6 from programmes p where p.id=$2 and exists(select 1 from applications a where a.student_id=$1 and a.programme_id=p.id and a.status='approved') returning id,title,file_name as "fileName",status,uploaded_at as "uploadedAt"`,
        [user.id, programmeId, title, fileName, mimeType, base64]);
        if (!rows[0]) return json({ error: "Homework can be uploaded only to an approved course." }, 400);
        return json(rows[0], 201, { "Cache-Control": "private, no-store" });
      } catch {
        return json({ error: "Homework storage is unavailable. Run the current PostgreSQL schema and try again." }, 503);
      }
    },
  } },
});
