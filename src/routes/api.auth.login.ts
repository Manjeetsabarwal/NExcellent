import { compare } from "bcryptjs";
import { createFileRoute } from "@tanstack/react-router";
import { authenticateLocalDemo, createSession, dbQuery, isSameOrigin, json } from "@/lib/server/postgres";

export const Route = createFileRoute("/api/auth/login")({
  server: { handlers: { POST: async ({ request }) => {
    if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
    const body = await request.json().catch(() => null) as { email?: unknown; password?: unknown } | null;
    if (typeof body?.email !== "string" || typeof body.password !== "string" || body.password.length < 8 || body.password.length > 128) {
      return json({ error: "Enter a valid email and password." }, 400);
    }
    try {
      const demoUser = await authenticateLocalDemo(body.email, body.password);
      if (demoUser) {
        const response = json({ ok: true, demo: true }, 200, { "Cache-Control": "no-store" });
        response.headers.append("Set-Cookie", await createSession(demoUser.id, request));
        return response;
      }
      const users = await dbQuery<{ id: string; password_hash: string }>(
        "select id,password_hash from auth_users where email = $1 limit 1",
        [body.email.trim().toLowerCase()],
      );
      if (!users[0] || !(await compare(body.password, users[0].password_hash))) {
        return json({ error: "Email or password was not accepted." }, 401);
      }
      const response = json({ ok: true }, 200, { "Cache-Control": "no-store" });
      response.headers.append("Set-Cookie", await createSession(users[0].id, request));
      return response;
    } catch {
      return json({ error: "Sign-in service is unavailable. Check the PostgreSQL and Redis configuration." }, 503);
    }
  } } },
});
