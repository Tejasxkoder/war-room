import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password hashing", () => {
  it("round trips the demo password", () => {
    const stored = hashPassword("demo-room");

    expect(stored.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("demo-room", stored)).toBe(true);
  });

  it("rejects the wrong password", () => {
    const stored = hashPassword("demo-room");

    expect(verifyPassword("demo-room!", stored)).toBe(false);
  });

  it("uses a fresh salt for every hash", () => {
    expect(hashPassword("demo-room")).not.toBe(hashPassword("demo-room"));
  });

  it("rejects missing and malformed hashes", () => {
    expect(verifyPassword("demo-room", null)).toBe(false);
    expect(verifyPassword("demo-room", "")).toBe(false);
    expect(verifyPassword("demo-room", "plain-text")).toBe(false);
  });
});
