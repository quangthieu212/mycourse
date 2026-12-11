import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const KEY = "ai-roadmap:user-state:v1";
const THEME_KEY = "ai-roadmap:theme";

const STATE = {
  startDate: "2026-11-20",
  track: "all",
  minutesPerDay: 150,
  progress: {
    1: { status: "done", completedAt: "2026-11-20T10:00:00.000Z" },
    2: { status: "done", completedAt: "2026-11-21T10:00:00.000Z" },
    3: { status: "skipped" },
  },
  checklist: { 4: { learn: true, practice: false, output: false } },
  shiftDays: 0,
  hiddenSteps: [],
  reminderTime: "",
};

const PAGES = [
  "/",
  "/today/",
  "/steps/1/",
  "/day/1/",
  "/day/365/",
  "/day/38/",
  "/day/284/",
  "/calendar/",
  "/progress/",
  "/settings/",
];

async function seed(page: Page, theme: "light" | "dark", state: unknown = STATE) {
  await page.goto("/");
  await page.evaluate(
    ([k, v, tk, t]) => {
      if (v) localStorage.setItem(k, v);
      else localStorage.removeItem(k);
      localStorage.setItem(tk, t);
    },
    [KEY, state ? JSON.stringify(state) : "", THEME_KEY, theme],
  );
}

async function scan(page: Page) {
  // Chờ hydrate xong (skeleton biến mất) rồi mới quét.
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".animate-pulse")).toHaveCount(0);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const summary = result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
  expect(summary).toEqual([]);
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`a11y (${theme})`, () => {
    test.beforeEach(({}, info) => {
      test.skip(info.project.name !== "chromium", "chỉ quét trên desktop");
    });

    test("/calendar/ week view has no WCAG A/AA violations", async ({ page }) => {
      await seed(page, theme);
      await page.goto("/calendar/");
      await page.getByRole("button", { name: "Tuần", exact: true }).click();
      await scan(page);
    });

    for (const path of PAGES) {
      test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
        await seed(page, theme);
        await page.goto(path);
        await scan(page);
      });
    }

    test("onboarding has no WCAG A/AA violations", async ({ page }) => {
      await seed(page, theme, null);
      await page.goto("/today/");
      await scan(page);
    });
  });
}

test("keyboard: skip link moves focus to main content", async ({ page }) => {
  await seed(page, "light");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /Bỏ qua tới nội dung/ });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main/);
});
