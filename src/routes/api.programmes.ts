import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, getCurrentUser, isLocalDemoUser, isSameOrigin, json, requireUser } from "@/lib/server/postgres";
import { createDemoProgramme, demoProgrammes } from "@/lib/server/demo-data";

type ProgrammeInput = { title?: unknown; slug?: unknown; category?: unknown; domain?: unknown; summary?: unknown; duration?: unknown; durationDays?: unknown; fee?: unknown; topics?: unknown; status?: unknown };

export const Route = createFileRoute("/api/programmes")({
  server: { handlers: {
    GET: async ({ request }) => {
      try {
        const user = await getCurrentUser(request);
        if (isLocalDemoUser(user)) {
          const rows = user?.role === "admin" ? demoProgrammes : demoProgrammes.filter((programme) => programme.status === "published");
          return json(rows, 200, { "Cache-Control": "private, no-store" });
        }
        const rows = user?.role === "admin"
          ? await dbQuery("select id,title,slug,category,domain,summary,duration,duration_days,fee,topics,status,created_at from programmes order by created_at desc")
          : await dbQuery("select id,title,slug,category,domain,summary,duration,duration_days,fee,topics from programmes where status='published' order by created_at desc");
        return json(rows, 200, { "Cache-Control": user ? "private, no-store" : "public, max-age=60, stale-while-revalidate=300" });
      } catch {
        return json({ error: "Programme catalogue is unavailable. Configure PostgreSQL and run the schema." }, 503);
      }
    },
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["admin"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      const body = await request.json().catch(() => null) as ProgrammeInput | null;
      const title = typeof body?.title === "string" ? body.title.trim() : "";
      const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
      const category = typeof body?.category === "string" ? body.category.trim() : "";
      const domain = typeof body?.domain === "string" ? body.domain.trim() : "";
      const summary = typeof body?.summary === "string" ? body.summary.trim() : "";
      const duration = typeof body?.duration === "string" ? body.duration.trim() : "";
      const durationDays = typeof body?.durationDays === "number" ? body.durationDays : Number.NaN;
      const fee = typeof body?.fee === "number" ? body.fee : Number.NaN;
      const topics = Array.isArray(body?.topics) ? body.topics.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean).slice(0, 20) : [];
      const status = body?.status === "published" ? "published" : "draft";
      if (title.length < 4 || title.length > 140 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120 || category.length < 2 || category.length > 80 || domain.length > 100 || summary.length < 10 || summary.length > 2000 || duration.length < 2 || duration.length > 80 || !Number.isInteger(durationDays) || durationDays < 1 || durationDays > 365 || !Number.isFinite(fee) || fee < 0 || fee > 1000000) return json({ error: "Check the programme details and internship day count." }, 400);
      if (status === "published" && fee > 0) return json({ error: "Payment checkout is not connected yet. Save paid programmes as drafts." }, 400);
      if (isLocalDemoUser(user)) return json(createDemoProgramme({ title, slug, category, domain, summary, duration, durationDays, fee, topics, status }), 201, { "Cache-Control": "no-store" });
      try {
        const rows = await dbQuery("insert into programmes(title,slug,category,domain,summary,duration,duration_days,fee,topics,status,created_by) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning *", [title,slug,category,domain,summary,duration,durationDays,fee,topics,status,user.id]);
        return json(rows[0], 201, { "Cache-Control": "no-store" });
      } catch (cause) {
        const code = (cause as { code?: string }).code;
        return json({ error: code === "23505" ? "A programme already uses this URL name." : "The programme could not be saved." }, code === "23505" ? 409 : 400);
      }
    },
  } },
});
