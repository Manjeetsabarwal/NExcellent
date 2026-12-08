import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, isLocalDemoUser, isSameOrigin, json, requireUser } from "@/lib/server/postgres";
import { demoActivities } from "@/lib/server/demo-data";

export const Route = createFileRoute("/api/activities")({
  server: { handlers: {
    GET: async ({ request }) => {
      const { user, response: denied } = await requireUser(request);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      if (isLocalDemoUser(user)) return json(demoActivities, 200, { "Cache-Control": "private, no-store" });
      try {
        const base = "select a.id,a.activity_date,a.topic,a.title,a.work_performed,a.learning_outcomes,a.hours,a.status,a.mentor_feedback,a.marks,a.created_at,json_build_object('full_name',p.full_name) as profiles from daily_activities a join profiles p on p.id=a.student_id";
        const rows = user.role === "admin"
          ? await dbQuery(`${base} order by a.activity_date desc`)
          : user.role === "student"
            ? await dbQuery(`${base} where a.student_id=$1 order by a.activity_date desc`, [user.id])
            : await dbQuery(`${base} join mentor_assignments ma on ma.programme_id=a.programme_id where ma.mentor_id=$1 order by a.activity_date desc`, [user.id]);
        return json(rows, 200, { "Cache-Control": "private, no-store" });
      } catch { return json({ error: "Activity storage is unavailable." }, 503); }
    },
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["student"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as Record<string, unknown> | null;
      const topic = typeof body?.topic === "string" ? body.topic.trim() : "";
      const programmeId = typeof body?.programmeId === "string" ? body.programmeId : "";
      const title = typeof body?.title === "string" ? body.title.trim() : "";
      const work = typeof body?.workPerformed === "string" ? body.workPerformed.trim() : "";
      const outcomes = typeof body?.learningOutcomes === "string" ? body.learningOutcomes.trim() : "";
      const date = typeof body?.activityDate === "string" ? body.activityDate : "";
      const hours = typeof body?.hours === "number" ? body.hours : Number.NaN;
      if (!/^[0-9a-f-]{36}$/i.test(programmeId) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || topic.length < 2 || topic.length > 100 || title.length < 4 || title.length > 160 || work.length < 20 || work.length > 5000 || outcomes.length < 10 || outcomes.length > 2000 || !Number.isFinite(hours) || hours <= 0 || hours > 16) return json({ error: "Complete each field. Work notes need at least 20 characters and learning outcomes at least 10." }, 400);
      try {
        const rows = await dbQuery(
          "insert into daily_activities(student_id,programme_id,activity_date,topic,title,work_performed,learning_outcomes,hours,status) select $1,p.id,$3,$4,$5,$6,$7,$8,'submitted' from programmes p where p.id=$2 and $4=any(p.topics) and exists(select 1 from applications a where a.student_id=$1 and a.programme_id=p.id and a.status='approved') returning *",
          [user.id,programmeId,date,topic,title,work,outcomes,hours],
        );
        if (!rows[0]) return json({ error: "Activity log could not be submitted. Check your approved programme and topic." }, 400);
        return json(rows[0], 201, { "Cache-Control": "private, no-store" });
      } catch { return json({ error: "Activity storage is unavailable." }, 503); }
    },
    PATCH: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["mentor", "admin"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as Record<string, unknown> | null;
      const id = typeof body?.id === "string" ? body.id : "";
      const status = body?.status === "approved" || body?.status === "revision_required" ? body.status : "";
      const feedback = typeof body?.feedback === "string" ? body.feedback.trim() : "";
      const marks = typeof body?.marks === "number" ? body.marks : Number.NaN;
      if (!/^[0-9a-f-]{36}$/i.test(id) || !status || feedback.length > 2000 || !Number.isFinite(marks) || marks < 0 || marks > 50) return json({ error: "Provide a valid review status, feedback, and score from 0 to 50." }, 400);
      try {
        const rows = await dbQuery(
          "update daily_activities a set status=$2,mentor_feedback=$3,marks=$4,evaluated_by=$5,evaluated_at=now(),updated_at=now() where a.id=$1 and a.status='submitted' and ($6='admin' or exists(select 1 from mentor_assignments ma where ma.mentor_id=$5 and ma.programme_id=a.programme_id)) returning a.*",
          [id,status,feedback,marks,user.id,user.role],
        );
        if (!rows[0]) return json({ error: "This activity is no longer awaiting review or is outside your assignments." }, 409);
        return json(rows[0], 200, { "Cache-Control": "private, no-store" });
      } catch { return json({ error: "Activity review could not be saved." }, 400); }
    },
  } },
});
