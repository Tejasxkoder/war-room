import type { Prisma } from "@/generated/prisma/client";
import { connection } from "next/server";

import { getDb } from "@/lib/db";
import { readWithRetry } from "@/lib/db-retry";
import { DEFAULT_SETTINGS, type SettingsView } from "@/lib/settings";

const settingsSelect = {
  orgName: true,
  timezone: true,
  retentionDays: true,
  agentModel: true,
  autoInvestigate: true,
  approvalThreshold: true,
  slackChannel: true,
  readOnlyTools: true,
} satisfies Prisma.SettingsSelect;

export async function getSettings(): Promise<SettingsView> {
  await connection();

  const row = await readWithRetry(() =>
    getDb().settings.findUnique({
      where: { id: "default" },
      select: settingsSelect,
    }),
  );

  return row ?? DEFAULT_SETTINGS;
}
