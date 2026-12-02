import { describe, expect, it } from "vitest";

import {
  createOtpTicket,
  hashOtpCode,
  OTP_MAX_ATTEMPTS,
  verifyOtpCode,
} from "@/lib/auth/otp";
import {
  MemoryOtpStore,
  getOtpStore,
  resetOtpStoreForTests,
} from "@/lib/auth/otp-store";

const user = { id: "usr_1", email: "tejas@northwind.dev" };

describe("otp codes", () => {
  it("creates a six digit code", () => {
    const { code } = createOtpTicket(user);

    expect(code).toMatch(/^\d{6}$/);
  });

  it("verifies the code it issued", () => {
    const { ticket, code } = createOtpTicket(user);

    expect(verifyOtpCode(ticket, code)).toBe(true);
  });

  it("rejects a different code", () => {
    const { ticket, code } = createOtpTicket(user);
    const other = code === "000000" ? "000001" : "000000";

    expect(verifyOtpCode(ticket, other)).toBe(false);
  });

  it("binds the hash to the ticket id", () => {
    expect(hashOtpCode("ticket-a", "123456")).not.toBe(
      hashOtpCode("ticket-b", "123456"),
    );
  });

  it("caps attempts", () => {
    expect(OTP_MAX_ATTEMPTS).toBe(5);
  });
});

describe("memory otp store", () => {
  it("consumes a ticket once", async () => {
    const store = new MemoryOtpStore();
    const { ticket } = createOtpTicket(user);

    await store.save(ticket);

    expect(await store.take(ticket.id)).not.toBeNull();
    expect(await store.take(ticket.id)).toBeNull();
  });

  it("rejects an expired ticket", async () => {
    const store = new MemoryOtpStore();
    const { ticket } = createOtpTicket(user, Date.now() - 400_000);

    await store.save(ticket);

    expect(await store.take(ticket.id)).toBeNull();
  });

  it("can remove a ticket", async () => {
    const store = new MemoryOtpStore();
    const { ticket } = createOtpTicket(user);

    await store.save(ticket);
    await store.remove(ticket.id);

    expect(await store.take(ticket.id)).toBeNull();
  });

  it("reuses the fallback store across route bundles", async () => {
    resetOtpStoreForTests();
    const first = await getOtpStore();
    const second = await getOtpStore();

    expect(second).toBe(first);
    resetOtpStoreForTests();
  });
});
