import { describe, expect, it } from "vitest";

import {
  ROOM_NOTE_MAX,
  approvalStatusMeta,
  eventKindMeta,
  formatCost,
  formatTokens,
  mergeRoomEvent,
  parseApprovalDecision,
  parseRoomNote,
  verdictLabel,
  type RoomEventView,
} from "@/lib/room";

const event = (overrides: Partial<RoomEventView> = {}): RoomEventView => ({
  id: "evt_1",
  at: "2026-12-03T10:00:00.000Z",
  actorType: "human",
  actorName: "Tejas Kumar",
  kind: "note",
  text: "Checking the pool.",
  citations: [],
  ...overrides,
});

describe("room note parsing", () => {
  it("rejects missing and blank notes", () => {
    expect(parseRoomNote(undefined)).toEqual({
      ok: false,
      error: "Write a note before posting.",
    });
    expect(parseRoomNote(42)).toEqual({
      ok: false,
      error: "Write a note before posting.",
    });
    expect(parseRoomNote("   \n  ")).toEqual({
      ok: false,
      error: "Write a note before posting.",
    });
  });

  it("trims a valid note", () => {
    expect(parseRoomNote("  Checking the pool.  ")).toEqual({
      ok: true,
      text: "Checking the pool.",
    });
  });

  it("accepts the maximum length and rejects one character over", () => {
    const max = "x".repeat(ROOM_NOTE_MAX);

    expect(parseRoomNote(max)).toEqual({ ok: true, text: max });
    expect(parseRoomNote(`${max}x`)).toEqual({
      ok: false,
      error: `Keep notes under ${ROOM_NOTE_MAX} characters.`,
    });
  });
});

describe("room approval parsing", () => {
  it("accepts only approved and rejected decisions", () => {
    expect(parseApprovalDecision("approved")).toBe("approved");
    expect(parseApprovalDecision("rejected")).toBe("rejected");
    expect(parseApprovalDecision("approve")).toBeNull();
    expect(parseApprovalDecision("PENDING")).toBeNull();
    expect(parseApprovalDecision(null)).toBeNull();
  });
});

describe("room metadata", () => {
  it("labels known event kinds and falls back to the raw kind", () => {
    expect(eventKindMeta("hypothesis")).toEqual({
      label: "Hypothesis",
      tone: "accent",
    });
    expect(eventKindMeta("page")).toEqual({ label: "Page", tone: "neutral" });
    expect(eventKindMeta("")).toEqual({ label: "Event", tone: "neutral" });
  });

  it("labels approval states", () => {
    expect(approvalStatusMeta("pending")).toEqual({
      label: "Pending",
      tone: "pending",
    });
    expect(approvalStatusMeta("approved")).toEqual({
      label: "Approved",
      tone: "approved",
    });
    expect(approvalStatusMeta("rejected")).toEqual({
      label: "Rejected",
      tone: "rejected",
    });
    expect(approvalStatusMeta("unknown")).toEqual({
      label: "Unknown",
      tone: "pending",
    });
  });

  it("labels verdicts", () => {
    expect(verdictLabel("probable")).toBe("Probable");
    expect(verdictLabel("partial")).toBe("Partial");
    expect(verdictLabel("needs review")).toBe("needs review");
    expect(verdictLabel("")).toBe("Unknown");
  });
});

describe("room event merging", () => {
  it("appends an event and keeps the timeline ordered", () => {
    const first = event({ id: "evt_1", at: "2026-12-03T10:00:00.000Z" });
    const second = event({ id: "evt_2", at: "2026-12-03T10:02:00.000Z" });
    const middle = event({ id: "evt_3", at: "2026-12-03T10:01:00.000Z" });

    expect(
      mergeRoomEvent([first, second], middle).map((item) => item.id),
    ).toEqual(["evt_1", "evt_3", "evt_2"]);
  });

  it("deduplicates by event id", () => {
    const first = event({ id: "evt_1" });
    const existing = [first];

    expect(mergeRoomEvent(existing, { ...first })).toBe(existing);
  });

  it("uses the id as a stable tie breaker", () => {
    const at = "2026-12-03T10:00:00.000Z";
    const a = event({ id: "evt_a", at });
    const b = event({ id: "evt_b", at });

    expect(mergeRoomEvent([b], a).map((item) => item.id)).toEqual([
      "evt_a",
      "evt_b",
    ]);
  });
});

describe("room run formatting", () => {
  it("formats token counts compactly", () => {
    expect(formatTokens(0)).toBe("0");
    expect(formatTokens(999)).toBe("999");
    expect(formatTokens(1_000)).toBe("1.0k");
    expect(formatTokens(18_420)).toBe("18.4k");
    expect(formatTokens(1_250_000)).toBe("1.3M");
  });

  it("formats cost in dollars with four decimals", () => {
    expect(formatCost(0)).toBe("$0.0000");
    expect(formatCost(0.0412)).toBe("$0.0412");
  });
});
