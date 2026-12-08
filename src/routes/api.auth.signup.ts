import { hash } from "bcryptjs";
import { createFileRoute } from "@tanstack/react-router";
import { createLocalDemoUser, createSession, dbQuery, isSameOrigin, json } from "@/lib/server/postgres";

export const Route = createFileRoute("/api/auth/signup")({
  server: { handlers: { POST: async ({ request }) => {
    if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
    const body = await request.json().catch(() => null) as { fullName?: unknown; email?: unknown; password?: unknown } | null;
    if (typeof body?.fullName !== "string" || body.fullName.trim().length < 2 || body.fullName.length > 100 || typeof body.email !== "string" || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) || typeof body.password !== "string" || body.password.length < 10 || body.password.length > 128) {
      return json({ error: "Enter your name, a valid email, and a password of at least 10 characters." }, 400);
    }
    try {
      const email = body.email.trim().toLowerCase();
      const passwordHash = await hash(body.password, 10);
      if (import.meta.env.DEV && !process.env.DATABASE_URL) {
        const demoUser = await createLocalDemoUser(body.fullName, email, passwordHash);
        if (!demoUser) return json({ error: "An account already exists for this email." }, 409);
        const response = json({ ok: true, demo: true }, 201, { "Cache-Control": "no-store" });
        response.headers.append("Set-Cookie", await createSession(demoUser.id, request));
        return response;
      }
      const rows = await dbQuery<{ id: string }>(
        "insert into auth_users(email,password_hash) values ($1,$2) on conflict (email) do nothing returning id",
        [email, passwordHash],
      );
      if (!rows[0]) return json({ error: "An account already exists for this email." }, 409);
      await dbQuery("insert into profiles(id,full_name,role) values ($1,$2,'student')", [rows[0].id, body.fullName.trim()]);
      const response = json({ ok: true }, 201, { "Cache-Control": "no-store" });
      response.headers.append("Set-Cookie", await createSession(rows[0].id, request));
      return response;
    } catch {
      return json({ error: "Account service is unavailable. Check the PostgreSQL and Redis configuration." }, 503);
    }
  } } },
});
