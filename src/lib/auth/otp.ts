import {
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";

import { getOtpStore, type OtpTicket } from "./otp-store";

export const OTP_MAX_ATTEMPTS = 5;

const DEFAULT_TTL_SECONDS = 300;

export function otpTtlSeconds(): number {
  const value = Number(process.env.OTP_TTL_SECONDS);
  if (!Number.isFinite(value) || value <= 0) return DEFAULT_TTL_SECONDS;
  return Math.floor(value);
}

export function createOtpTicket(
  user: { id: string; email: string },
  now = Date.now(),
): { ticket: OtpTicket; code: string } {
  const id = randomBytes(16).toString("hex");
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

  const ticket: OtpTicket = {
    id,
    userId: user.id,
    email: user.email,
    codeHash: hashOtpCode(id, code),
    attempts: 0,
    createdAt: now,
    expiresAt: now + otpTtlSeconds() * 1000,
  };

  return { ticket, code };
}

export function hashOtpCode(ticketId: string, code: string): string {
  return createHash("sha256").update(`${ticketId}:${code}`).digest("hex");
}

export function verifyOtpCode(ticket: OtpTicket, code: string): boolean {
  const expected = Buffer.from(ticket.codeHash, "hex");
  const actual = Buffer.from(hashOtpCode(ticket.id, code), "hex");

  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export { getOtpStore };
export type { OtpTicket };
