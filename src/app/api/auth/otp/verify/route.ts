import { NextResponse } from "next/server";

import type { User } from "@/generated/prisma/client";
import {
  getOtpStore,
  OTP_MAX_ATTEMPTS,
  verifyOtpCode,
  type OtpTicket,
} from "@/lib/auth/otp";
import {
  SESSION_COOKIE,
  sessionCookieOptions,
  signSessionToken,
} from "@/lib/auth/session";
import { getDb } from "@/lib/db";

type RequestBody = {
  ticketId?: unknown;
  code?: unknown;
};

export async function POST(request: Request) {
  let body: RequestBody;

  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return NextResponse.json(
      { error: "Send a valid JSON body." },
      { status: 400 },
    );
  }

  const ticketId =
    typeof body.ticketId === "string" ? body.ticketId.trim() : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";

  if (!ticketId) {
    return NextResponse.json(
      { error: "Start the sign in again." },
      { status: 422 },
    );
  }

  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { error: "Enter the six digit code." },
      { status: 422 },
    );
  }

  const store = await getOtpStore();

  let ticket: OtpTicket | null;

  try {
    ticket = await store.take(ticketId);
  } catch {
    return NextResponse.json(
      { error: "Could not read the code. Try again." },
      { status: 503 },
    );
  }

  if (!ticket) {
    return NextResponse.json(
      { error: "That code expired. Request a new one." },
      { status: 410 },
    );
  }

  if (ticket.attempts >= OTP_MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: "Too many attempts. Request a new code." },
      { status: 429 },
    );
  }

  if (!verifyOtpCode(ticket, code)) {
    const attempts = ticket.attempts + 1;
    const remaining = OTP_MAX_ATTEMPTS - attempts;

    if (remaining <= 0) {
      await store.remove(ticket.id).catch(() => undefined);
      return NextResponse.json(
        { error: "Too many attempts. Request a new code." },
        { status: 429 },
      );
    }

    await store.save({ ...ticket, attempts }).catch(() => undefined);

    return NextResponse.json(
      {
        error: `That code is not right. ${remaining} ${
          remaining === 1 ? "try" : "tries"
        } left.`,
        remainingAttempts: remaining,
      },
      { status: 422 },
    );
  }

  let user: User | null;

  try {
    user = await getDb().user.findUnique({ where: { id: ticket.userId } });
  } catch {
    return NextResponse.json(
      { error: "The database is unavailable." },
      { status: 503 },
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: "That account no longer exists." },
      { status: 401 },
    );
  }

  const token = await signSessionToken({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    org: user.org,
    initials: user.initials,
  });

  const response = NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      org: user.org,
      initials: user.initials,
    },
  });

  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return response;
}
