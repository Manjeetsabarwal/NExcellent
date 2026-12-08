import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, isLocalDemoUser, isSameOrigin, json, requireUser } from "@/lib/server/postgres";
import { encryptConfiguration } from "@/lib/server/integrations";

export const Route = createFileRoute("/api/integrations")({
  server: { handlers: {
    POST: async ({ request }) => {
      if (!isSameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
      const { user, response: denied } = await requireUser(request, ["admin"]);
      if (denied) return denied;
      if (!user) return json({ error: "Sign in to continue." }, 401);
      if (isLocalDemoUser(user)) return json({ error: "Local demo accounts cannot store live service credentials. Configure connections in a database-backed admin account." }, 400);
      const body = await request.json().catch(() => null) as Record<string, unknown> | null;
      const provider = body?.provider === "microsoft" || body?.provider === "razorpay" ? body.provider : "";
      const environment = typeof body?.environment === "string" ? body.environment : "";
      const values = body?.values && typeof body.values === "object" && !Array.isArray(body.values) ? body.values as Record<string, unknown> : {};
      if (provider === "microsoft") {
        if (environment !== "production" || typeof values.tenantId !== "string" || !/^[0-9a-f-]{36}$/i.test(values.tenantId) || typeof values.clientId !== "string" || !/^[0-9a-f-]{36}$/i.test(values.clientId) || typeof values.clientSecret !== "string" || values.clientSecret.length < 16 || values.clientSecret.length > 512 || typeof values.organizerEmail !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.organizerEmail)) return json({ error: "Enter valid Microsoft tenant and app IDs, the client secret and the organizer's Microsoft 365 email." }, 400);
      } else if (provider === "razorpay") {
        if (!(["test", "live"].includes(environment)) || typeof values.keyId !== "string" || !/^rzp_(test|live)_[A-Za-z0-9]+$/.test(values.keyId) || (environment === "test" && !values.keyId.startsWith("rzp_test_")) || (environment === "live" && !values.keyId.startsWith("rzp_live_")) || typeof values.keySecret !== "string" || values.keySecret.length < 12 || values.keySecret.length > 256 || typeof values.webhookSecret !== "string" || values.webhookSecret.length < 12 || values.webhookSecret.length > 256) return json({ error: "Enter a matching Razorpay key ID, key secret and webhook secret for the selected test or live mode." }, 400);
      } else return json({ error: "Choose Microsoft Teams or Razorpay." }, 400);
      try {
        const encrypted = await encryptConfiguration(values);
        await dbQuery(`insert into integration_credentials(provider,environment,encrypted_payload,configured_by,updated_at)
          values($1,$2,$3,$4,now()) on conflict(provider,environment) do update set encrypted_payload=excluded.encrypted_payload,configured_by=excluded.configured_by,updated_at=now()`, [provider,environment,encrypted,user.id]);
        return json({ ok: true, provider, environment }, 200, { "Cache-Control": "no-store" });
      } catch (error) {
        const message = error instanceof Error && error.message.startsWith("Set an INTEGRATION_ENCRYPTION_KEY") ? error.message : "Integration settings could not be saved. Run the updated PostgreSQL schema and check the server encryption key.";
        return json({ error: message }, 503);
      }
    },
  } },
});
