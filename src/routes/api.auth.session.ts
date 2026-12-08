import { createFileRoute } from "@tanstack/react-router";
import { clearAuthCookies, getCurrentUser, isSameOrigin, json, revokeSession } from "@/lib/server/postgres";

export const Route = createFileRoute("/api/auth/session")({
  server: { handlers: {
    GET: async ({ request }) => {
      try {
        return json({ user: await getCurrentUser(request) }, 200, { "Cache-Control": "no-store" });
      } catch {
        return json({ error: "Authentication service is unavailable." }, 503, { "Cache-Control": "no-store" });
      }
    },
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      try { await revokeSession(request); } catch { /* Clearing the browser cookie still completes sign-out. */ }
      const response = json({ ok: true }, 200, { "Cache-Control": "no-store" });
      for (const value of clearAuthCookies(request)) response.headers.append("Set-Cookie", value);
      return response;
    },
  } },
});
