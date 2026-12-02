import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";

import {
  SESSION_COOKIE,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth/session";

const user = {
  id: "usr_1",
  name: "Tejas Kumar",
  email: "tejas@northwind.dev",
  role: "On call",
  org: "Northwind Labs",
  initials: "TK",
};

describe("session tokens", () => {
  it("names the cookie", () => {
    expect(SESSION_COOKIE).toBe("wr_session");
  });

  it("verifies a token it signed", async () => {
    const token = await signSessionToken(user);
    const claims = await verifySessionToken(token);

    expect(claims?.sub).toBe("usr_1");
    expect(claims?.email).toBe("tejas@northwind.dev");
    expect(claims?.name).toBe("Tejas Kumar");
    expect(claims?.role).toBe("On call");
    expect(claims?.org).toBe("Northwind Labs");
    expect(claims?.initials).toBe("TK");
  });

  it("rejects a missing token", async () => {
    expect(await verifySessionToken(undefined)).toBeNull();
    expect(await verifySessionToken("")).toBeNull();
  });

  it("rejects a tampered token", async () => {
    const token = await signSessionToken(user);
    const [header, payload, signature] = token.split(".");
    const tampered = `${header}.${payload}.${signature.slice(0, -2)}xx`;

    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    const other = await new SignJWT({ email: user.email })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("another-secret"));

    expect(await verifySessionToken(other)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const expired = await new SignJWT({ email: user.email })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 3600)
      .sign(
        new TextEncoder().encode(
          process.env.AUTH_SECRET ?? "war-room-development-only-session-secret",
        ),
      );

    expect(await verifySessionToken(expired)).toBeNull();
  });
});
