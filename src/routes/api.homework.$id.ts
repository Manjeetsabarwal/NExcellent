import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, getCurrentUser, isLocalDemoUser, json } from "@/lib/server/postgres";
import { getDemoHomeworkFile } from "@/lib/server/learning-hub-demo";

export const Route = createFileRoute("/api/homework/$id")({
  server: { handlers: {
    GET: async ({ request, params }) => {
      const user = await getCurrentUser(request);
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const id = params.id;
      if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "File was not found." }, 404);
      let item: { file_name: string; mime_type: string; content_base64: string } | null = null;
      if (isLocalDemoUser(user)) {
        const file = getDemoHomeworkFile(id, user.id);
        if (file) item = { file_name: file.fileName, mime_type: file.mimeType, content_base64: file.base64 };
      } else {
        try {
          const allowedRole = user.role === "admin" || user.role === "student" || user.role === "mentor";
          if (!allowedRole) return json({ error: "You do not have access to this file." }, 403);
          const rows = user.role === "admin"
            ? await dbQuery<{ file_name: string; mime_type: string; content_base64: string }>("select file_name,mime_type,content_base64 from homework_submissions where id=$1", [id])
            : user.role === "student"
              ? await dbQuery<{ file_name: string; mime_type: string; content_base64: string }>("select file_name,mime_type,content_base64 from homework_submissions where id=$1 and student_id=$2", [id, user.id])
              : await dbQuery<{ file_name: string; mime_type: string; content_base64: string }>("select h.file_name,h.mime_type,h.content_base64 from homework_submissions h join mentor_assignments ma on ma.programme_id=h.programme_id where h.id=$1 and ma.mentor_id=$2", [id, user.id]);
          item = rows[0] ?? null;
        } catch {
          return json({ error: "Homework storage is unavailable." }, 503);
        }
      }
      if (!item) return json({ error: "File was not found." }, 404);
      const bytes = Uint8Array.from(atob(item.content_base64), (char) => char.charCodeAt(0));
      const safeName = item.file_name.replace(/[\r\n"\\]/g, "_");
      return new Response(bytes, { headers: { "Content-Type": item.mime_type, "Content-Disposition": `attachment; filename="${safeName}"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
    },
  } },
});
