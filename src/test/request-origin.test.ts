import { describe, expect, it } from "vitest";

import { clearAuthCookies, createSession, isSameOrigin } from "@/lib/server/postgres";

describe("request origin behind a reverse proxy", () => {
  it("accepts the public HTTPS origin when Harbor proxies internally over HTTP", () => {
    const request = new Request("http://127.0.0.1:20000/api/auth/login", {
      method: "POST",
      headers: {
        Host: "ncpl.net.in",
        Origin: "https://ncpl.net.in",
        "X-Forwarded-Proto": "https",
      },
    });

    expect(isSameOrigin(request)).toBe(true);
  });

  it("continues accepting direct same-origin local requests", () => {
    const request = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { Host: "localhost:3000", Origin: "http://localhost:3000" },
    });

    expect(isSameOrigin(request)).toBe(true);
  });

  it("rejects a cross-site request even when proxy headers are present", () => {
    const request = new Request("http://127.0.0.1:20000/api/auth/login", {
      method: "POST",
      headers: {
        Host: "ncpl.net.in",
        Origin: "https://attacker.example",
        "X-Forwarded-Proto": "https",
      },
    });

    expect(isSameOrigin(request)).toBe(false);
  });

  it("marks sessions and cleared cookies secure when the public request used HTTPS", async () => {
    const request = new Request("http://127.0.0.1:20000/api/auth/login", {
      method: "POST",
      headers: { Host: "ncpl.net.in", "X-Forwarded-Proto": "https" },
    });

    expect(await createSession("test-user", request)).toContain("; Secure");
    expect(clearAuthCookies(request)[0]).toContain("; Secure");
  });
});
