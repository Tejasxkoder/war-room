import { beforeEach, describe, expect, it, vi } from "vitest";

const { queryRaw } = vi.hoisted(() => ({
  queryRaw: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  getDb: () => ({ $queryRaw: queryRaw }),
}));

import { GET } from "@/app/api/health/route";

describe("health route", () => {
  beforeEach(() => {
    queryRaw.mockReset();
  });

  it("returns ok when the database responds", async () => {
    queryRaw.mockResolvedValue([{ "?column?": 1 }]);

    const response = await GET();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.service).toBe("war-room");
    expect(body.database).toBe("up");
  });

  it("returns a valid timestamp", async () => {
    queryRaw.mockResolvedValue([{ "?column?": 1 }]);

    const response = await GET();
    const body = await response.json();

    expect(typeof body.timestamp).toBe("string");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });

  it("returns 503 when the database is down", async () => {
    queryRaw.mockRejectedValue(new Error("connection refused"));

    const response = await GET();
    expect(response.status).toBe(503);

    const body = await response.json();
    expect(body.ok).toBe(false);
    expect(body.database).toBe("down");
  });
});
