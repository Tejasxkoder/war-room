import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";

const PUBLIC_API = new Set([
  "/api/health",
  "/api/session",
  "/api/auth/otp/request",
  "/api/auth/otp/verify",
  "/api/auth/logout",
]);

const APP_PATHS = [
  "/app",
  "/overview",
  "/incidents",
  "/services",
  "/agent-runs",
  "/benchmarks",
  "/settings",
];

function isAppPath(pathname: string): boolean {
  return APP_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (pathname.startsWith("/sign-in")) {
    if (session) {
      return NextResponse.redirect(new URL("/overview", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    if (PUBLIC_API.has(pathname)) return NextResponse.next();

    if (!session) {
      return NextResponse.json(
        { error: "Sign in to continue." },
        { status: 401 },
      );
    }

    return NextResponse.next();
  }

  if (isAppPath(pathname) && !session) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/app",
    "/overview",
    "/overview/:path*",
    "/incidents",
    "/incidents/:path*",
    "/services",
    "/services/:path*",
    "/agent-runs",
    "/agent-runs/:path*",
    "/benchmarks",
    "/benchmarks/:path*",
    "/settings",
    "/settings/:path*",
    "/api/:path*",
    "/sign-in",
  ],
};
