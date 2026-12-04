import { describe, expect, it } from "vitest";

import {
  DEFAULT_SETTINGS,
  isValidTimeZone,
  validateSettings,
  type SettingsInput,
} from "@/lib/settings";

const validInput: SettingsInput = {
  orgName: "Northwind Labs",
  timezone: "Asia/Kolkata",
  retentionDays: 30,
  agentModel: "provider-fast",
  autoInvestigate: true,
  approvalThreshold: 0.6,
  slackChannel: "#war-room",
  readOnlyTools: true,
};

describe("settings validation", () => {
  it("accepts the seeded workspace values", () => {
    expect(validateSettings(validInput)).toEqual({
      ok: true,
      value: DEFAULT_SETTINGS,
    });
  });

  it("trims names and normalises channel and numeric fields", () => {
    const result = validateSettings({
      ...validInput,
      orgName: "  Northwind Labs  ",
      timezone: " UTC ",
      retentionDays: "45",
      agentModel: " provider-fast ",
      approvalThreshold: "0.755",
      slackChannel: " #War-Room ",
    });

    expect(result).toEqual({
      ok: true,
      value: {
        ...DEFAULT_SETTINGS,
        timezone: "UTC",
        retentionDays: 45,
        approvalThreshold: 0.76,
        slackChannel: "#war-room",
      },
    });
  });

  it("rejects every invalid field with a readable error", () => {
    const result = validateSettings({
      orgName: "x",
      timezone: "Mars/Olympus",
      retentionDays: "0",
      agentModel: "bad model!",
      autoInvestigate: false,
      approvalThreshold: "1.5",
      slackChannel: "war-room",
      readOnlyTools: false,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("Expected validation to fail");

    expect(Object.keys(result.errors).sort()).toEqual([
      "agentModel",
      "approvalThreshold",
      "orgName",
      "retentionDays",
      "slackChannel",
      "timezone",
    ]);
  });

  it("rejects invalid retention bounds", () => {
    for (const retentionDays of [0, 366, 12.5, "nope"]) {
      const result = validateSettings({ ...validInput, retentionDays });
      expect(result.ok).toBe(false);
    }
  });

  it("rejects invalid approval thresholds", () => {
    for (const approvalThreshold of [-0.1, 1.1, "nope", Number.NaN]) {
      const result = validateSettings({ ...validInput, approvalThreshold });
      expect(result.ok).toBe(false);
    }
  });

  it("keeps the stored booleans", () => {
    const result = validateSettings({
      ...validInput,
      autoInvestigate: false,
      readOnlyTools: false,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Expected validation to pass");

    expect(result.value.autoInvestigate).toBe(false);
    expect(result.value.readOnlyTools).toBe(false);
  });
});

describe("timezone validation", () => {
  it("accepts a known IANA timezone and UTC", () => {
    expect(isValidTimeZone("Asia/Kolkata")).toBe(true);
    expect(isValidTimeZone("UTC")).toBe(true);
  });

  it("rejects an unknown timezone", () => {
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
  });
});
