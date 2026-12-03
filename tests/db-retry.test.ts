import { describe, expect, it } from "vitest";

import { isClosedConnectionError, readWithRetry } from "@/lib/db-retry";

describe("closed connection detection", () => {
  it("recognises the Prisma code and driver messages", () => {
    expect(isClosedConnectionError({ code: "P1017" })).toBe(true);
    expect(
      isClosedConnectionError(new Error("Server has closed the connection.")),
    ).toBe(true);
    expect(isClosedConnectionError(new Error("ConnectionClosed"))).toBe(true);
  });

  it("ignores unrelated failures", () => {
    expect(isClosedConnectionError(null)).toBe(false);
    expect(isClosedConnectionError("nope")).toBe(false);
    expect(isClosedConnectionError({ code: "P2025" })).toBe(false);
    expect(
      isClosedConnectionError(new Error("The database is unavailable.")),
    ).toBe(false);
  });
});

describe("read retry", () => {
  it("retries once after a closed connection", async () => {
    let calls = 0;

    const result = await readWithRetry(async () => {
      calls += 1;

      if (calls === 1) {
        throw Object.assign(new Error("Server has closed the connection."), {
          code: "P1017",
        });
      }

      return "ok";
    });

    expect(result).toBe("ok");
    expect(calls).toBe(2);
  });

  it("does not retry other failures", async () => {
    let calls = 0;

    await expect(
      readWithRetry(async () => {
        calls += 1;
        throw new Error("The database is unavailable.");
      }),
    ).rejects.toThrow("The database is unavailable.");

    expect(calls).toBe(1);
  });
});
