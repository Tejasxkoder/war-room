import { describe, expect, it } from "vitest";

import { safeNext } from "@/lib/safe-next";

describe("safeNext", () => {
  it("falls back when the value is missing", () => {
    expect(safeNext(undefined)).toBe("/overview");
    expect(safeNext([])).toBe("/overview");
    expect(safeNext("")).toBe("/overview");
  });

  it("keeps a same origin path with a query string", () => {
    expect(safeNext("/incidents?q=checkout")).toBe("/incidents?q=checkout");
    expect(safeNext("/incidents/inc_441#timeline")).toBe(
      "/incidents/inc_441#timeline",
    );
  });

  it("uses the first value when the parameter repeats", () => {
    expect(safeNext(["/services", "/settings"])).toBe("/services");
  });

  it("rejects absolute and protocol relative URLs", () => {
    expect(safeNext("https://evil.example")).toBe("/overview");
    expect(safeNext("//evil.example")).toBe("/overview");
    expect(safeNext("/\\evil.example")).toBe("/overview");
  });

  it("rejects relative paths and control characters", () => {
    expect(safeNext("overview")).toBe("/overview");
    expect(safeNext("/overview\nset-cookie: x")).toBe("/overview");
    expect(safeNext("/overview\r\n")).toBe("/overview");
  });
});
