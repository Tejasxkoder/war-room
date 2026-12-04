"use server";

import { revalidatePath } from "next/cache";

import { getSession } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import {
  validateSettings,
  type SettingsActionState,
} from "@/lib/settings";

export async function saveSettings(
  _previous: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  void _previous;
  const session = await getSession();

  if (!session) {
    return {
      status: "error",
      message: "Sign in to save settings.",
      errors: {},
    };
  }

  const result = validateSettings({
    orgName: String(formData.get("orgName") ?? ""),
    timezone: String(formData.get("timezone") ?? ""),
    retentionDays: String(formData.get("retentionDays") ?? ""),
    agentModel: String(formData.get("agentModel") ?? ""),
    autoInvestigate: formData.get("autoInvestigate") === "on",
    approvalThreshold: String(formData.get("approvalThreshold") ?? ""),
    slackChannel: String(formData.get("slackChannel") ?? ""),
    readOnlyTools: formData.get("readOnlyTools") === "on",
  });

  if (!result.ok) {
    return {
      status: "error",
      message: "Fix the highlighted fields.",
      errors: result.errors,
    };
  }

  try {
    await getDb().settings.upsert({
      where: { id: "default" },
      update: result.value,
      create: {
        id: "default",
        ...result.value,
      },
    });

    revalidatePath("/settings");
    return {
      status: "success",
      message: "Settings saved to the seeded workspace.",
      errors: {},
    };
  } catch {
    return {
      status: "error",
      message: "Could not save settings. Try again.",
      errors: {},
    };
  }
}
