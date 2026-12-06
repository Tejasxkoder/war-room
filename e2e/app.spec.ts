import { expect, test, type Page } from "@playwright/test";

const DEMO_EMAIL = process.env.DEMO_EMAIL ?? "tejas@northwind.dev";
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? "demo-room";

async function signIn(page: Page, next = "/overview") {
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);

  await expect(
    page.getByRole("heading", { name: "Open the room." }),
  ).toBeVisible();

  await page.getByLabel("Work email").fill(DEMO_EMAIL);
  await page.getByLabel("Password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Send sign in code" }).click();

  const preview = page.getByRole("status");
  await expect(preview).toBeVisible();

  const code = (await preview.innerText()).match(/\b\d{6}\b/)?.[0];
  expect(code, "The preview should show a six digit code.").toBeTruthy();

  await page.getByLabel("Sign in code").fill(code ?? "");
  await page.getByRole("button", { name: "Enter the room" }).click();

  await page.waitForURL(`**${next}`);
  await expect(page.getByRole("main")).toBeVisible();
}

test("signs in with the seeded demo account", async ({ page }) => {
  await signIn(page);

  await expect(
    page.getByRole("heading", { name: "Overview", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "payments returning 5xx" }),
  ).toBeVisible();
});

test("opens an incident, posts a note and approves the change", async ({
  page,
}) => {
  await signIn(page);

  await page.goto("/incidents");
  await expect(
    page.getByRole("heading", { name: /4 incidents in the room/ }),
  ).toBeVisible();

  await page.locator('a[href="/incidents/inc_441"]:visible').first().click();
  await expect(page).toHaveURL(/\/incidents\/inc_441$/);
  await expect(
    page.getByRole("heading", { name: "payments returning 5xx", level: 1 }),
  ).toBeVisible();

  const note = `E2E note ${Date.now()}`;
  await page.getByLabel("Add a note").fill(note);
  await page.getByRole("button", { name: "Post note" }).click();
  await expect(page.getByText(note)).toBeVisible();

  const approve = page.getByRole("button", {
    name: "Approve Rollback deploy#441",
  });

  if (await approve.isVisible().catch(() => false)) {
    await approve.click();
  }

  const approvalPanel = page.getByRole("region", { name: "Human approval" });
  await expect(approvalPanel.getByText(/Approved by/)).toBeVisible();
});

test("toggles the theme and remembers it after a reload", async ({ page }) => {
  await signIn(page);

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");

  await page.reload();
  await expect(
    page.getByRole("button", { name: "Switch to dark theme" }),
  ).toBeVisible();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test.describe("mobile", () => {
  test.use({
    viewport: { width: 360, height: 900 },
    isMobile: true,
    hasTouch: true,
  });

  test("opens the mobile menu and moves to another screen", async ({
    page,
  }) => {
    await signIn(page);

    await page.getByRole("button", { name: "Open menu" }).click();

    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Benchmarks" }).click();

    await expect(page).toHaveURL(/\/benchmarks$/);
    await expect(
      page.getByRole("heading", { name: "Benchmarks", level: 1 }),
    ).toBeVisible();
  });
});
