import { NextResponse } from "next/server";

import type { User } from "@/generated/prisma/client";
import { deliverOtp, OtpDeliveryError } from "@/lib/auth/deliver";
import { createOtpTicket, getOtpStore, otpTtlSeconds } from "@/lib/auth/otp";
import { verifyPassword } from "@/lib/auth/password";
import { getDb } from "@/lib/db";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type RequestBody = {
  email?: unknown;
  password?: unknown;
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

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!EMAIL.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 422 },
    );
  }

  if (password.length < 4) {
    return NextResponse.json(
      { error: "Password must be at least 4 characters." },
      { status: 422 },
    );
  }

  let user: User | null;

  try {
    user = await getDb().user.findUnique({ where: { email } });
  } catch {
    return NextResponse.json(
      { error: "The database is unavailable." },
      { status: 503 },
    );
  }

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Email or password is incorrect." },
      { status: 401 },
    );
  }

  const { ticket, code } = createOtpTicket(user);
  const ttl = otpTtlSeconds();

  let delivery: Awaited<ReturnType<typeof deliverOtp>>;

  try {
    delivery = await deliverOtp(user.email, code);
  } catch (error) {
    if (error instanceof OtpDeliveryError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Could not send the code. Try again." },
      { status: 502 },
    );
  }

  try {
    await (await getOtpStore()).save(ticket);
  } catch {
    return NextResponse.json(
      { error: "Could not store the code. Try again." },
      { status: 503 },
    );
  }

  return NextResponse.json({
    ok: true,
    ticketId: ticket.id,
    email: user.email,
    delivery: delivery.channel,
    expiresAt: new Date(ticket.expiresAt).toISOString(),
    ttlSeconds: ttl,
    ...(delivery.channel === "preview" ? { demoCode: delivery.demoCode } : {}),
  });
}
