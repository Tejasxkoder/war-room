"use client";

import { Save } from "lucide-react";
import { useActionState } from "react";

import { saveSettings } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import {
  INITIAL_SETTINGS_ACTION_STATE,
  TIMEZONES,
  type SettingsActionState,
  type SettingsView,
} from "@/lib/settings";
import { cn } from "@/lib/utils";

const inputClass =
  "border-border-strong bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-10 w-full rounded-md border px-3 text-sm transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-[3px]";
const labelClass = "text-sm font-medium";
const hintClass = "text-dim text-xs leading-5";
const errorClass = "text-destructive mt-1 text-xs leading-5";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className={errorClass}>
      {message}
    </p>
  );
}

export function SettingsForm({ settings }: { settings: SettingsView }) {
  const [state, formAction, pending] = useActionState<
    SettingsActionState,
    FormData
  >(saveSettings, INITIAL_SETTINGS_ACTION_STATE);
  const timezoneOptions = Array.from(
    new Set<string>([settings.timezone, ...TIMEZONES]),
  );
  // Remount the uncontrolled fields when the saved values change so the form
  // shows what was actually persisted after a successful save.
  const formKey = JSON.stringify(settings);

  return (
    <form
      key={formKey}
      action={formAction}
      noValidate
      aria-busy={pending}
      className="border-border bg-card rounded-lg border"
    >
      <div className="border-border-soft border-b px-4 py-4 sm:px-5">
        <h2 className="text-sm font-semibold">Workspace rules</h2>
        <p className="text-muted-foreground mt-1 text-xs leading-5">
          These values save to Postgres. They do not run jobs or send messages
          in this preview.
        </p>
      </div>

      <div className="space-y-6 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="orgName" className={labelClass}>
              Organisation
            </label>
            <input
              id="orgName"
              name="orgName"
              type="text"
              autoComplete="organization"
              defaultValue={settings.orgName}
              aria-invalid={state.errors.orgName ? true : undefined}
              aria-describedby={
                state.errors.orgName ? "settings-orgName-error" : undefined
              }
              className={inputClass}
            />
            <FieldError
              id="settings-orgName-error"
              message={state.errors.orgName}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="timezone" className={labelClass}>
              Timezone
            </label>
            <select
              id="timezone"
              name="timezone"
              defaultValue={settings.timezone}
              aria-invalid={state.errors.timezone ? true : undefined}
              aria-describedby={
                state.errors.timezone ? "settings-timezone-error" : undefined
              }
              className={inputClass}
            >
              {timezoneOptions.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
            </select>
            <FieldError
              id="settings-timezone-error"
              message={state.errors.timezone}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="retentionDays" className={labelClass}>
              Retention days
            </label>
            <input
              id="retentionDays"
              name="retentionDays"
              type="number"
              min={1}
              max={365}
              step={1}
              inputMode="numeric"
              defaultValue={settings.retentionDays}
              aria-invalid={state.errors.retentionDays ? true : undefined}
              aria-describedby={
                state.errors.retentionDays
                  ? "settings-retentionDays-hint settings-retentionDays-error"
                  : "settings-retentionDays-hint"
              }
              className={inputClass}
            />
            <p id="settings-retentionDays-hint" className={hintClass}>
              Demo audit window. No retention job runs in this preview.
            </p>
            <FieldError
              id="settings-retentionDays-error"
              message={state.errors.retentionDays}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="agentModel" className={labelClass}>
              Agent model id
            </label>
            <input
              id="agentModel"
              name="agentModel"
              type="text"
              spellCheck={false}
              defaultValue={settings.agentModel}
              aria-invalid={state.errors.agentModel ? true : undefined}
              aria-describedby={
                state.errors.agentModel
                  ? "settings-agentModel-hint settings-agentModel-error"
                  : "settings-agentModel-hint"
              }
              className={inputClass}
            />
            <p id="settings-agentModel-hint" className={hintClass}>
              Stored provider id. The preview does not call a live model.
            </p>
            <FieldError
              id="settings-agentModel-error"
              message={state.errors.agentModel}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="approvalThreshold" className={labelClass}>
              Approval threshold
            </label>
            <input
              id="approvalThreshold"
              name="approvalThreshold"
              type="number"
              min={0}
              max={1}
              step={0.05}
              inputMode="decimal"
              defaultValue={settings.approvalThreshold}
              aria-invalid={state.errors.approvalThreshold ? true : undefined}
              aria-describedby={
                state.errors.approvalThreshold
                  ? "settings-approvalThreshold-hint settings-approvalThreshold-error"
                  : "settings-approvalThreshold-hint"
              }
              className={inputClass}
            />
            <p id="settings-approvalThreshold-hint" className={hintClass}>
              Stored policy value. The room approval stays manual.
            </p>
            <FieldError
              id="settings-approvalThreshold-error"
              message={state.errors.approvalThreshold}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="slackChannel" className={labelClass}>
              Alert channel
            </label>
            <input
              id="slackChannel"
              name="slackChannel"
              type="text"
              spellCheck={false}
              defaultValue={settings.slackChannel}
              aria-invalid={state.errors.slackChannel ? true : undefined}
              aria-describedby={
                state.errors.slackChannel
                  ? "settings-slackChannel-hint settings-slackChannel-error"
                  : "settings-slackChannel-hint"
              }
              className={inputClass}
            />
            <p id="settings-slackChannel-hint" className={hintClass}>
              Stored label. No Slack messages are sent in this preview.
            </p>
            <FieldError
              id="settings-slackChannel-error"
              message={state.errors.slackChannel}
            />
          </div>
        </div>

        <fieldset className="border-border-soft rounded-md border p-4">
          <legend className="px-1 text-sm font-semibold">Policy flags</legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="flex items-start gap-3">
              <input
                id="autoInvestigate"
                name="autoInvestigate"
                type="checkbox"
                defaultChecked={settings.autoInvestigate}
                className="border-input accent-primary mt-0.5 size-4 rounded border"
              />
              <span>
                <span className="block text-sm font-medium">
                  Auto investigate
                </span>
                <span className="text-dim mt-0.5 block text-xs leading-5">
                  Stored flag. It does not start a live investigation.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3">
              <input
                id="readOnlyTools"
                name="readOnlyTools"
                type="checkbox"
                defaultChecked={settings.readOnlyTools}
                className="border-input accent-primary mt-0.5 size-4 rounded border"
              />
              <span>
                <span className="block text-sm font-medium">
                  Read only tools
                </span>
                <span className="text-dim mt-0.5 block text-xs leading-5">
                  Stored flag. Agent tool calls stay simulated in this preview.
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        {state.status !== "idle" ? (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={cn(
              "text-sm leading-5",
              state.status === "error" ? "text-destructive" : "text-primary",
            )}
          >
            {state.message}
          </p>
        ) : null}

        <div className="border-border-soft flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-dim text-xs leading-5">
            Saved values reload from Postgres on the next visit.
          </p>
          <Button type="submit" disabled={pending}>
            <Save aria-hidden="true" />
            {pending ? "Saving" : "Save settings"}
          </Button>
        </div>
      </div>
    </form>
  );
}
