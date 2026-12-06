import { execSync } from "node:child_process";

export default function globalSetup() {
  if (process.env.E2E_SKIP_SEED === "1") return;

  execSync("pnpm db:seed", {
    cwd: process.cwd(),
    env: process.env,
    stdio: "inherit",
  });
}
