import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "wr_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12;

const DEV_SECRET = "war-room-development-only-session-secret";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  org: string;
  initials: string;
};

export type SessionClaims = {
  sub: string;
  name: string;
  email: string;
  role: string;
  org: string;
  initials: string;
};

function secretKey(): Uint8Array {
  const value = process.env.AUTH_SECRET?.trim();

  if (value) return new TextEncoder().encode(value);

  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set in production.");
  }

  return new TextEncoder().encode(DEV_SECRET);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    name: user.name,
    email: user.email,
    role: user.role,
    org: user.org,
    initials: user.initials,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySessionToken(
  token: string | null | undefined,
): Promise<SessionClaims | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string") return null;
    if (typeof payload.email !== "string") return null;

    return {
      sub: payload.sub,
      name: typeof payload.name === "string" ? payload.name : "",
      email: payload.email,
      role: typeof payload.role === "string" ? payload.role : "",
      org: typeof payload.org === "string" ? payload.org : "",
      initials: typeof payload.initials === "string" ? payload.initials : "",
    };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
