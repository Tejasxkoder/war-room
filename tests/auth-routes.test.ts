import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetOtpStoreForTests } from "@/lib/auth/otp-store";
import { hashPassword } from "@/lib/auth/password";

const { findUnique } = vi.hoisted(() => ({ findUnique: vi.fn() }));

vi.mock("@/lib/db", () => ({
  getDb: () => ({ user: { findUnique } }),
}));

import { POST as logout } from "@/app/api/auth/logout/route";
import { POST as requestOtp } from "@/app/api/auth/otp/request/route";
import { POST as verifyOtp } from "@/app/api/auth/otp/verify/route";
import { GET as session } from "@/app/api/session/route";

const user = {
  id: "usr_1",
  name: "Tejas Kumar",
  email: "tejas@northwind.dev",
  role: "On call",
  org: "Northwind Labs",
  initials: "TK",
  passwordHash: hashPassword("demo-room"),
};

function jsonRequest(path: string, body: unknown): Request {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function cookiesOf(response: Response): string {
  return response.headers.get("set-cookie") ?? "";
}

beforeEach(() => {
  findUnique.mockReset();
  findUnique.mockResolvedValue(user);
  delete process.env.REDIS_URL;
  delete process.env.RESEND_API_KEY;
  process.env.DEMO_OTP = "true";
  resetOtpStoreForTests();
});

describe("otp request route", () => {
  it("rejects an invalid body", async () => {
    const response = await requestOtp(
      new Request("http://localhost/api/auth/otp/request", {
        method: "POST",
        body: "not json",
      }),
    );

    expect(response.status).toBe(400);
  });

  it("rejects a wrong password with a generic message", async () => {
    const response = await requestOtp(
      jsonRequest("/api/auth/otp/request", {
        email: user.email,
        password: "wrong-password",
      }),
    );

    expect(response.status).toBe(401);
    expect((await response.json()).error).toBe(
      "Email or password is incorrect.",
    );
  });

  it("issues a ticket and shows the code in preview mode", async () => {
    const response = await requestOtp(
      jsonRequest("/api/auth/otp/request", {
        email: user.email,
        password: "demo-room",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.delivery).toBe("preview");
    expect(body.ticketId).toEqual(expect.any(String));
    expect(body.demoCode).toMatch(/^\d{6}$/);
    expect(body.ttlSeconds).toBe(300);
  });
});

describe("otp verify route", () => {
  async function issueTicket() {
    const response = await requestOtp(
      jsonRequest("/api/auth/otp/request", {
        email: user.email,
        password: "demo-room",
      }),
    );
    return response.json() as Promise<{
      ticketId: string;
      demoCode: string;
    }>;
  }

  it("rejects a wrong code and keeps the ticket alive", async () => {
    const { ticketId, demoCode } = await issueTicket();
    const other = demoCode === "000000" ? "000001" : "000000";

    const wrong = await verifyOtp(
      jsonRequest("/api/auth/otp/verify", { ticketId, code: other }),
    );

    expect(wrong.status).toBe(422);
    expect((await wrong.json()).remainingAttempts).toBe(4);

    const right = await verifyOtp(
      jsonRequest("/api/auth/otp/verify", { ticketId, code: demoCode }),
    );

    expect(right.status).toBe(200);
  });

  it("accepts a code once and sets a session cookie", async () => {
    const { ticketId, demoCode } = await issueTicket();

    const response = await verifyOtp(
      jsonRequest("/api/auth/otp/verify", { ticketId, code: demoCode }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.user.email).toBe(user.email);
    expect(cookiesOf(response)).toContain("wr_session=");
    expect(cookiesOf(response)).toContain("HttpOnly");

    const reuse = await verifyOtp(
      jsonRequest("/api/auth/otp/verify", { ticketId, code: demoCode }),
    );

    expect(reuse.status).toBe(410);
  });

  it("rejects an unknown ticket", async () => {
    const response = await verifyOtp(
      jsonRequest("/api/auth/otp/verify", {
        ticketId: "missing",
        code: "123456",
      }),
    );

    expect(response.status).toBe(410);
  });

  it("rejects a code that is not six digits", async () => {
    const response = await verifyOtp(
      jsonRequest("/api/auth/otp/verify", {
        ticketId: "any",
        code: "12",
      }),
    );

    expect(response.status).toBe(422);
  });
});

describe("session route", () => {
  it("reports signed out without a cookie", async () => {
    const response = await session(
      new NextRequest("http://localhost/api/session"),
    );

    expect((await response.json()).authenticated).toBe(false);
  });

  it("reports the signed in user from the cookie", async () => {
    const { ticketId, demoCode } = await (async () => {
      const issued = await requestOtp(
        jsonRequest("/api/auth/otp/request", {
          email: user.email,
          password: "demo-room",
        }),
      );
      return issued.json();
    })();

    const verified = await verifyOtp(
      jsonRequest("/api/auth/otp/verify", { ticketId, code: demoCode }),
    );
    const token = cookiesOf(verified).split(";")[0].split("=")[1];

    const response = await session(
      new NextRequest("http://localhost/api/session", {
        headers: { cookie: `wr_session=${token}` },
      }),
    );
    const body = await response.json();

    expect(body.authenticated).toBe(true);
    expect(body.user.email).toBe(user.email);
  });
});

describe("logout route", () => {
  it("clears the session cookie", async () => {
    const response = await logout();

    expect(response.status).toBe(200);
    expect(cookiesOf(response)).toContain("Max-Age=0");
  });
});
