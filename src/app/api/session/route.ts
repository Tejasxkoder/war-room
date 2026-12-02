import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const claims = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
  );

  if (!claims) {
    return NextResponse.json({ authenticated: false });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: claims.sub,
      name: claims.name,
      email: claims.email,
      role: claims.role,
      org: claims.org,
      initials: claims.initials,
    },
  });
}
