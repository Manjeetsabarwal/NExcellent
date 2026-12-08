import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, isLocalDemoUser, isSameOrigin, json, requireUser } from "@/lib/server/postgres";
import { learningHubDemo, saveDemoResource, saveDemoSchedule, setDemoCourseComplete } from "@/lib/server/learning-hub-demo";
import { demoProgrammes } from "@/lib/server/demo-data";
import type { LearningHubData } from "@/lib/learning-hub";
import { createTeamsSchedule, getIntegrationConfiguration, readTeamsAttendance } from "@/lib/server/integrations";

async function syncRecentTeamsAttendance(organizerConfig: Record<string, string>) {
  const pending = await dbQuery<{ id: string; programme_id: string; teams_join_url: string; teams_meeting_id: string | null; duration_minutes: number }>(`update course_schedules set teams_last_synced_at=now()
    where teams_join_url<>'' and (teams_last_synced_at is null or teams_last_synced_at < now()-interval '15 minutes')
    returning id,programme_id,teams_join_url,teams_meeting_id,duration_minutes`);
  for (const schedule of pending.slice(0, 20)) {
    try {
      const reports = await readTeamsAttendance(organizerConfig, schedule.teams_join_url);
      const students = await dbQuery<{ student_id: string; email: string }>(`select a.student_id,u.email from applications a join auth_users u on u.id=a.student_id
        where a.programme_id=$1 and a.status='approved'`, [schedule.programme_id]);
      for (const report of reports) {
        const byEmail = new Map(report.records.map((record) => [record.email.toLowerCase(), record]));
        for (const student of students) {
          const record = byEmail.get(student.email.toLowerCase());
          const minutes = record?.minutes ?? 0;
          const status = minutes >= schedule.duration_minutes * 0.75 ? "present" : minutes > 0 ? "late" : "absent";
          await dbQuery(`insert into teams_attendance(student_id,schedule_id,session_date,minutes_attended,attendance_status,graph_meeting_id,graph_record_id,synced_at)
            values($1,$2,$3::date,$4,$5,$6,$7,now()) on conflict(student_id,schedule_id,session_date) do update set
            minutes_attended=excluded.minutes_attended,attendance_status=excluded.attendance_status,graph_record_id=excluded.graph_record_id,synced_at=now()`,
          [student.student_id,schedule.id,report.sessionDate,minutes,status,schedule.teams_meeting_id,record?.recordId ?? null]);
        }
      }
    } catch {
      // A missing or not-yet-ready Teams report must not block dashboards.
    }
  }
}

export const Route = createFileRoute("/api/learning-hub")({
  server: { handlers: {
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["admin", "mentor"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as Record<string, unknown> | null;
      const type = body?.type;
      const programmeId = typeof body?.programmeId === "string" ? body.programmeId : "";
      if (!/^[0-9a-f-]{36}$/i.test(programmeId)) return json({ error: "Select a valid course." }, 400);
      if (type === "completion") {
        const email = typeof body?.studentEmail === "string" ? body.studentEmail.trim().toLowerCase() : "";
        const complete = body?.complete !== false;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter the student's account email." }, 400);
        if (isLocalDemoUser(user)) {
          if (email !== "student@ncpl.demo" || programmeId !== "10000000-0000-4000-8000-000000000001") return json({ error: "Use student@ncpl.demo and the demo course to update the sample completion status." }, 400);
          setDemoCourseComplete("00000000-0000-4000-8000-000000000002", complete);
          return json({ ok: true, complete }, 200, { "Cache-Control": "private, no-store" });
        }
        try {
          const allowed = user.role === "admin"
            ? await dbQuery<{ id: string }>("select a.id from applications a join auth_users u on u.id=a.student_id where a.programme_id=$1 and lower(u.email)=$2 and a.status='approved' limit 1", [programmeId,email])
            : await dbQuery<{ id: string }>("select a.id from applications a join auth_users u on u.id=a.student_id join mentor_assignments ma on ma.programme_id=a.programme_id and ma.mentor_id=$3 where a.programme_id=$1 and lower(u.email)=$2 and a.status='approved' limit 1", [programmeId,email,user.id]);
          if (!allowed[0]) return json({ error: "No approved student application is assigned to your instructor account for this course." }, 404);
          await dbQuery("update applications set course_completed=$2,updated_at=now() where id=$1", [allowed[0].id,complete]);
          return json({ ok: true, complete }, 200, { "Cache-Control": "private, no-store" });
        } catch { return json({ error: "Completion status could not be saved. Check the current PostgreSQL schema." }, 503); }
      }
      if (user.role !== "admin") return json({ error: "Only administrators can manage course schedules and resources." }, 403);
      if (type === "schedule") {
        const day = typeof body?.day === "string" ? body.day : "";
        const startsAt = typeof body?.startsAt === "string" ? body.startsAt : "";
        const duration = Number(body?.durationMinutes);
        const joinUrl = typeof body?.joinUrl === "string" ? body.joinUrl.trim() : "";
        const instructorEmail = typeof body?.instructorEmail === "string" ? body.instructorEmail.trim().toLowerCase() : "";
        const days: Record<string, number> = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };
        if (!(day in days) || !/^\d{2}:\d{2}$/.test(startsAt) || !Number.isInteger(duration) || duration < 15 || duration > 480 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(instructorEmail)) return json({ error: "Check the instructor email, class day, start time, and duration." }, 400);
        if (joinUrl) {
          try { const parsed = new URL(joinUrl); if (parsed.protocol !== "https:" || !parsed.hostname.endsWith("teams.microsoft.com")) return json({ error: "Use an HTTPS Microsoft Teams meeting link." }, 400); }
          catch { return json({ error: "Enter a valid Teams meeting URL." }, 400); }
        }
        if (isLocalDemoUser(user)) {
          const course = demoProgrammes.find((item) => item.id === programmeId);
          if (!course) return json({ error: "The course was not found." }, 404);
          const saved = saveDemoSchedule({ id: "", programmeId, course: course.title, day, startsAt, durationMinutes: duration, joinUrl, syncStatus: joinUrl ? "manual" : "pending", instructor: instructorEmail });
          return json(saved, 201, { "Cache-Control": "private, no-store" });
        }
        try {
          const instructor = await dbQuery<{ id: string }>("select p.id from profiles p join auth_users u on u.id=p.id where lower(u.email)=$1 and p.role='mentor' limit 1", [instructorEmail]);
          if (!instructor[0]) return json({ error: "No instructor account matches this email. Ask an administrator to provision the account first." }, 400);
          const programmes = await dbQuery<{ title: string; duration_days: number }>("select title,duration_days from programmes where id=$1 limit 1", [programmeId]);
          if (!programmes[0]) return json({ error: "The course was not found." }, 404);
          let finalJoinUrl = joinUrl;
          let meetingId: string | null = null;
          let syncStatus: "manual" | "pending" | "connected" = joinUrl ? "manual" : "pending";
          if (!joinUrl) {
            const microsoft = await getIntegrationConfiguration("microsoft", "production");
            if (microsoft) {
              try {
                const students = await dbQuery<{ email: string }>("select distinct u.email from applications a join auth_users u on u.id=a.student_id where a.programme_id=$1 and a.status='approved'", [programmeId]);
                const meeting = await createTeamsSchedule(microsoft, { course: programmes[0].title, day, startsAt, durationMinutes: duration, durationDays: Number(programmes[0].duration_days), studentEmails: students.map((item) => item.email) });
                finalJoinUrl = meeting.joinUrl;
                meetingId = meeting.eventId;
                syncStatus = "connected";
              } catch {
                return json({ error: "Teams could not create this class. Check Microsoft Graph calendar permission, admin consent and the organizer email." }, 502);
              }
            }
          }
          const rows = await dbQuery("insert into course_schedules(programme_id,instructor_id,day_of_week,starts_at,duration_minutes,teams_join_url,teams_meeting_id,teams_sync_status) values($1,$2,$3,$4::time,$5,$6,$7,$8) returning id", [programmeId,instructor[0].id,days[day],startsAt,duration,finalJoinUrl,meetingId,syncStatus]);
          if (!rows[0]) return json({ error: "The class could not be saved." }, 400);
          return json({ id: rows[0].id }, 201, { "Cache-Control": "private, no-store" });
        } catch { return json({ error: "Schedule storage is unavailable. Run the updated PostgreSQL schema and try again." }, 503); }
      }
      if (type === "resource") {
        const title = typeof body?.title === "string" ? body.title.trim() : "";
        const description = typeof body?.description === "string" ? body.description.trim() : "";
        const resourceUrl = typeof body?.url === "string" ? body.url.trim() : "";
        try { const parsed = new URL(resourceUrl); if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return json({ error: "Use a valid web link for the resource." }, 400); }
        catch { return json({ error: "Enter a valid resource link." }, 400); }
        if (title.length < 2 || title.length > 160 || description.length > 1000) return json({ error: "Enter a resource title and a short description." }, 400);
        if (isLocalDemoUser(user)) {
          const course = demoProgrammes.find((item) => item.id === programmeId);
          if (!course) return json({ error: "The course was not found." }, 404);
          return json(saveDemoResource({ id: "", programmeId, course: course.title, title, description, url: resourceUrl }), 201, { "Cache-Control": "private, no-store" });
        }
        try {
          const rows = await dbQuery("insert into course_resources(programme_id,title,description,resource_url,created_by) select id,$2,$3,$4,$5 from programmes where id=$1 returning id", [programmeId,title,description,resourceUrl,user.id]);
          if (!rows[0]) return json({ error: "The course was not found." }, 404);
          return json(rows[0], 201, { "Cache-Control": "private, no-store" });
        } catch { return json({ error: "Resource storage is unavailable. Run the updated PostgreSQL schema and try again." }, 503); }
      }
      return json({ error: "Choose a supported learning workspace action." }, 400);
    },
    GET: async ({ request }) => {
      const { user, response: denied } = await requireUser(request);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      if (isLocalDemoUser(user)) return json(learningHubDemo(user.role, user.id), 200, { "Cache-Control": "private, no-store" });
      try {
        const courseBase = `select p.id,p.title,p.duration_days,p.status,
          coalesce((select round(100.0 * count(*) filter (where da.status in ('approved','evaluated')) / nullif(count(*),0)) from daily_activities da where da.programme_id=p.id and da.student_id=$1),0)::int as progress,
          coalesce((select full_name from profiles where id=(select mentor_id from mentor_assignments where programme_id=p.id limit 1)),'NCPL Instructor') as instructor
          from programmes p`;
        const courses = user.role === "admin"
          ? await dbQuery(`${courseBase} order by p.created_at desc`, [user.id])
          : user.role === "student"
            ? await dbQuery(`${courseBase} join applications a on a.programme_id=p.id where a.student_id=$1 and a.status='approved' order by a.created_at desc`, [user.id])
            : await dbQuery(`${courseBase} join mentor_assignments ma on ma.programme_id=p.id where ma.mentor_id=$1 order by p.created_at desc`, [user.id]);

        const courseScope = user.role === "admin" ? "true" : user.role === "student"
          ? "exists(select 1 from applications a where a.programme_id=p.id and a.student_id=$1 and a.status='approved')"
          : "exists(select 1 from mentor_assignments ma where ma.programme_id=p.id and ma.mentor_id=$1)";
        const schedule = await dbQuery(`select s.id,s.programme_id,p.title as course,
          trim(to_char(s.day_of_week,'Day')) as day,to_char(s.starts_at,'HH24:MI') as starts_at,
          s.duration_minutes,s.teams_join_url as join_url,s.teams_sync_status as sync_status,
          coalesce(i.full_name,'NCPL Instructor') as instructor
          from course_schedules s join programmes p on p.id=s.programme_id left join profiles i on i.id=s.instructor_id
          where ${courseScope} order by s.day_of_week,s.starts_at`, [user.id]);
        const secretStatuses = await dbQuery<{ provider: string; environment: string }>("select provider,environment from integration_credentials");
        const connected = (provider: string, env: string) => secretStatuses.some((item) => item.provider === provider && item.environment === env);
        if (connected("microsoft", "production")) {
          try {
            const microsoft = await getIntegrationConfiguration("microsoft", "production");
            if (microsoft) await syncRecentTeamsAttendance(microsoft);
          } catch { /* Dashboard remains available while Microsoft is offline. */ }
        }
        const resources = await dbQuery(`select r.id,r.programme_id,p.title as course,r.title,r.description,r.resource_url as url,r.file_name as "fileName"
          from course_resources r join programmes p on p.id=r.programme_id where ${courseScope} order by r.created_at desc`, [user.id]);
        const homework = user.role === "student"
          ? await dbQuery(`select h.id,h.programme_id,p.title as course,h.title,h.file_name as "fileName",h.status,h.feedback,h.uploaded_at as "uploadedAt" from homework_submissions h join programmes p on p.id=h.programme_id where h.student_id=$1 order by h.uploaded_at desc`, [user.id])
          : user.role === "admin"
            ? await dbQuery(`select h.id,h.programme_id,p.title as course,h.title,h.file_name as "fileName",h.status,h.feedback,h.uploaded_at as "uploadedAt" from homework_submissions h join programmes p on p.id=h.programme_id order by h.uploaded_at desc limit 200`)
            : await dbQuery(`select h.id,h.programme_id,p.title as course,h.title,h.file_name as "fileName",h.status,h.feedback,h.uploaded_at as "uploadedAt" from homework_submissions h join programmes p on p.id=h.programme_id join mentor_assignments ma on ma.programme_id=p.id where ma.mentor_id=$1 order by h.uploaded_at desc limit 200`, [user.id]);
        const attendance = user.role === "admin" ? [] : await dbQuery(`select t.id,t.session_date as date,p.title as course,t.minutes_attended as minutes,t.attendance_status as status
          from teams_attendance t join course_schedules s on s.id=t.schedule_id join programmes p on p.id=s.programme_id
          where ${user.role === "student" ? "t.student_id=$1" : "exists(select 1 from mentor_assignments ma where ma.programme_id=p.id and ma.mentor_id=$1)"}
          order by t.session_date desc limit 200`, [user.id]);
        const payments = user.role === "admin" ? await dbQuery(`select t.id,coalesce(p.full_name,'Student') as student,coalesce(pr.title,'Course') as course,(t.amount_paise / 100.0)::numeric as amount,t.status,t.mode,t.created_at as "createdAt" from payment_transactions t left join profiles p on p.id=t.student_id left join programmes pr on pr.id=t.programme_id order by t.created_at desc limit 500`) : [];
        const data: LearningHubData = {
          courses: courses.map((item) => ({ id: String(item.id), title: String(item.title), durationDays: Number(item.duration_days), progress: Number(item.progress ?? 0), status: String(item.status), instructor: String(item.instructor) })),
          schedule: schedule.map((item) => ({ id: String(item.id), programmeId: String(item.programme_id), course: String(item.course), day: String(item.day).trim(), startsAt: String(item.starts_at), durationMinutes: Number(item.duration_minutes), joinUrl: String(item.join_url), syncStatus: item.sync_status as LearningHubData["schedule"][number]["syncStatus"], instructor: String(item.instructor) })),
          resources: resources.map((item) => ({ id: String(item.id), programmeId: String(item.programme_id), course: String(item.course), title: String(item.title), description: String(item.description), url: String(item.url), fileName: typeof item.fileName === "string" ? item.fileName : undefined })),
          homework: homework.map((item) => ({ id: String(item.id), programmeId: String(item.programme_id), course: String(item.course), title: String(item.title), fileName: String(item.fileName), status: item.status as LearningHubData["homework"][number]["status"], feedback: String(item.feedback), uploadedAt: new Date(String(item.uploadedAt)).toISOString() })),
          attendance: attendance.map((item) => ({ id: String(item.id), date: String(item.date).slice(0, 10), course: String(item.course), minutes: Number(item.minutes), status: item.status as LearningHubData["attendance"][number]["status"] })),
          payments: payments.map((item) => ({ id: String(item.id), student: String(item.student), course: String(item.course), amount: Number(item.amount), status: item.status as LearningHubData["payments"][number]["status"], mode: item.mode as LearningHubData["payments"][number]["mode"], createdAt: new Date(String(item.createdAt)).toISOString() })),
          documentStatus: { acceptanceReady: false, certificateReady: false },
          integrations: { microsoft: connected("microsoft", "production"), razorpayTest: connected("razorpay", "test"), razorpayLive: connected("razorpay", "live") },
        };
        return json(data, 200, { "Cache-Control": "private, no-store" });
      } catch {
        return json({ error: "Learning workspace storage is unavailable. Run the current PostgreSQL schema, then try again." }, 503);
      }
    },
  } },
});
