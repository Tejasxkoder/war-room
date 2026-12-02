import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { signSessionToken } from "@/lib/auth/session";
import { proxy } from "@/proxy";

const user = {
  id: "usr_1",
  name: "Tejas Kumar",
  email: "tejas@northwind.dev",
  role: "On call",
  org: "Northwind Labs",
  initials: "TK",
};

function request(path: string, token?: string): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    headers: token ? { cookie: `wr_session=${token}` } : undefined,
  });
}

describe("proxy", () => {
  it("sends signed out visitors from the room to sign in", async () => {
    const response = await proxy(request("/app"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/sign-in?next=%2Fapp");
  });

  it("guards every app tab", async () => {
    for (const path of [
      "/overview",
      "/incidents",
      "/incidents/inc_441",
      "/services",
      "/agent-runs",
      "/benchmarks",
      "/settings",
    ]) {
      const response = await proxy(request(path));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toContain(
        `/sign-in?next=${encodeURIComponent(path)}`,
      );
    }
  });

  it("blocks protected api routes without a session", async () => {
    const response = await proxy(request("/api/incidents"));

    expect(response.status).toBe(401);
    expect((await response.json()).error).toBe("Sign in to continue.");
  });

  it("lets the health check through", async () => {
    const response = await proxy(request("/api/health"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("lets the auth endpoints through", async () => {
    for (const path of ["/api/auth/otp/request", "/api/session"]) {
      const response = await proxy(request(path));
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("sends signed in visitors away from sign in", async () => {
    const token = await signSessionToken(user);
    const response = await proxy(request("/sign-in", token));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/overview");
  });

  it("lets a signed in visitor into the room", async () => {
    const token = await signSessionToken(user);
    const response = await proxy(request("/app", token));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("lets a signed in visitor through every app tab", async () => {
    const token = await signSessionToken(user);

    for (const path of [
      "/overview",
      "/incidents",
      "/incidents/inc_441",
      "/services",
      "/agent-runs",
      "/benchmarks",
      "/settings",
    ]) {
      const response = await proxy(request(path, token));
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });
});
