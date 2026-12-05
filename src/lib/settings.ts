export const TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Singapore",
  "Australia/Sydney",
] as const;

export type SettingsView = {
  orgName: string;
  timezone: string;
  retentionDays: number;
  agentModel: string;
  autoInvestigate: boolean;
  approvalThreshold: number;
  slackChannel: string;
  readOnlyTools: boolean;
};

export type SettingsInput = {
  orgName: string;
  timezone: string;
  retentionDays: string | number;
  agentModel: string;
  autoInvestigate: boolean;
  approvalThreshold: string | number;
  slackChannel: string;
  readOnlyTools: boolean;
};

export type SettingsErrors = Partial<Record<keyof SettingsInput, string>>;

export type SettingsValidation =
  { ok: true; value: SettingsView } | { ok: false; errors: SettingsErrors };

export type SettingsActionState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: SettingsErrors;
};

export const DEFAULT_SETTINGS: SettingsView = {
  orgName: "Northwind Labs",
  timezone: "Asia/Kolkata",
  retentionDays: 30,
  agentModel: "provider-fast",
  autoInvestigate: true,
  approvalThreshold: 0.6,
  slackChannel: "#war-room",
  readOnlyTools: true,
};

export const INITIAL_SETTINGS_ACTION_STATE: SettingsActionState = {
  status: "idle",
  message: "Changes save to the seeded workspace.",
  errors: {},
};

export function isValidTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}

export function validateSettings(input: SettingsInput): SettingsValidation {
  const errors: SettingsErrors = {};

  const orgName = input.orgName.trim();
  if (orgName.length < 2 || orgName.length > 80) {
    errors.orgName = "Enter an organisation name from 2 to 80 characters.";
  }

  const timezone = input.timezone.trim();
  if (!timezone || !isValidTimeZone(timezone)) {
    errors.timezone = "Choose a valid timezone.";
  }

  const retentionDays =
    typeof input.retentionDays === "number"
      ? input.retentionDays
      : Number(input.retentionDays);
  if (
    !Number.isInteger(retentionDays) ||
    retentionDays < 1 ||
    retentionDays > 365
  ) {
    errors.retentionDays = "Use a whole number from 1 to 365 days.";
  }

  const agentModel = input.agentModel.trim();
  if (
    agentModel.length < 2 ||
    agentModel.length > 80 ||
    !/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(agentModel)
  ) {
    errors.agentModel =
      "Enter a model id with letters, numbers, dot, dash or colon.";
  }

  const approvalThreshold =
    typeof input.approvalThreshold === "number"
      ? input.approvalThreshold
      : Number(input.approvalThreshold);
  if (
    !Number.isFinite(approvalThreshold) ||
    approvalThreshold < 0 ||
    approvalThreshold > 1
  ) {
    errors.approvalThreshold = "Use a number from 0 to 1.";
  }

  const slackChannel = input.slackChannel.trim().toLowerCase();
  if (!/^#[a-z0-9][a-z0-9-]{0,79}$/.test(slackChannel)) {
    errors.slackChannel = "Use a channel name like #war-room.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      orgName,
      timezone,
      retentionDays,
      agentModel,
      autoInvestigate: input.autoInvestigate,
      approvalThreshold: Math.round(approvalThreshold * 100) / 100,
      slackChannel,
      readOnlyTools: input.readOnlyTools,
    },
  };
}
