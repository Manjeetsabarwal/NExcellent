import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, isLocalDemoUser, isSameOrigin, json, requireUser } from "@/lib/server/postgres";
import { demoApplications } from "@/lib/server/demo-data";

export const Route = createFileRoute("/api/applications")({
  server: { handlers: {
    GET: async ({ request }) => {
      const { user, response: denied } = await requireUser(request, ["student", "admin"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      if (isLocalDemoUser(user)) return json(demoApplications(user.role), 200, { "Cache-Control": "private, no-store" });
      try {
        const rows = user.role === "admin"
          ? await dbQuery("select a.id,a.programme_id,a.status,a.institution,a.degree,a.semester,a.academic_session,a.selected_topics,a.created_at,json_build_object('title',p.title,'slug',p.slug) as programmes from applications a join programmes p on p.id=a.programme_id order by a.created_at desc")
          : await dbQuery("select a.id,a.programme_id,a.status,a.institution,a.degree,a.semester,a.academic_session,a.selected_topics,a.created_at,json_build_object('title',p.title,'slug',p.slug) as programmes from applications a join programmes p on p.id=a.programme_id where a.student_id=$1 order by a.created_at desc", [user.id]);
        return json(rows, 200, { "Cache-Control": "private, no-store" });
      } catch { return json({ error: "Application storage is unavailable." }, 503); }
    },
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["student"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as Record<string, unknown> | null;
      const programmeId = typeof body?.programmeId === "string" ? body.programmeId : "";
      const institution = typeof body?.institution === "string" ? body.institution.trim() : "";
      const degree = typeof body?.degree === "string" ? body.degree.trim() : "";
      const semester = typeof body?.semester === "string" ? body.semester.trim() : "";
      const academicSession = typeof body?.academicSession === "string" ? body.academicSession.trim() : "";
      const topics = Array.isArray(body?.topics) ? body.topics.filter((x): x is string => typeof x === "string").slice(0, 10) : [];
      if (!/^[0-9a-f-]{36}$/i.test(programmeId) || institution.length < 2 || institution.length > 180 || degree.length < 2 || degree.length > 120 || semester.length < 1 || semester.length > 40 || academicSession.length < 4 || academicSession.length > 30 || !topics.length || topics.some((topic) => topic.length > 100)) return json({ error: "Complete the institution, course, semester, academic session, and at least one topic." }, 400);
      try {
        const rows = await dbQuery(
          "insert into applications(student_id,programme_id,institution,degree,semester,academic_session,selected_topics,status) select $1,p.id,$3,$4,$5,$6,$7,'submitted' from programmes p where p.id=$2 and p.status='published' and p.fee=0 and $7::text[] <@ p.topics returning *",
          [user.id,programmeId,institution,degree,semester,academicSession,topics],
        );
        if (!rows[0]) return json({ error: "This application could not be submitted. Confirm the programme is open and the selected topics are valid." }, 400);
        return json(rows[0], 201, { "Cache-Control": "private, no-store" });
      } catch (cause) {
        const code = (cause as { code?: string }).code;
        return json({ error: code === "23505" ? "You have already applied to this programme." : "This application could not be submitted." }, code === "23505" ? 409 : 400);
      }
    },
    PATCH: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["admin"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as { id?: unknown; status?: unknown } | null;
      const id = typeof body?.id === "string" ? body.id : "";
      const status = body?.status === "approved" || body?.status === "rejected" || body?.status === "under_review" ? body.status : "";
      if (!/^[0-9a-f-]{36}$/i.test(id) || !status) return json({ error: "Choose a valid application and review status." }, 400);
      try {
        const rows = await dbQuery("update applications set status=$2,updated_at=now() where id=$1 returning *", [id,status]);
        if (!rows[0]) return json({ error: "Application was not found." }, 404);
        return json(rows[0], 200, { "Cache-Control": "private, no-store" });
      } catch { return json({ error: "Application review could not be saved." }, 400); }
    },
  } },
});
