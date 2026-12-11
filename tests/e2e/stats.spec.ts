import { expect, test, type Page } from "@playwright/test";

function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Hôm nay = ngày học 7. Ngày 1–3 xong, 4 bỏ qua, 5 trễ, 6 xong. */
async function seed(page: Page) {
  const done = { status: "done", completedAt: "2027-01-01T00:00:00.000Z" };
  const state = {
    startDate: isoDaysAgo(6),
    track: "all",
    minutesPerDay: 150,
    progress: { 1: done, 2: done, 3: done, 4: { status: "skipped" }, 6: done },
    checklist: {},
    shiftDays: 0,
    hiddenSteps: [],
    reminderTime: "",
  };
  await page.goto("/");
  await page.evaluate(
    (s) => localStorage.setItem("ai-roadmap:user-state:v1", JSON.stringify(s)),
    state,
  );
  // Store đã nạp state rỗng khi mở "/", tải lại để đọc state vừa ghi
  await page.reload();
}

test("progress page: numbers match seeded state", async ({ page }) => {
  await seed(page);
  await page.getByRole("navigation").getByRole("link", { name: "Tiến độ" }).click();
  await expect(page.getByRole("heading", { name: "Tiến độ", level: 1 })).toBeVisible();

  await expect(page.getByTestId("overall-summary")).toHaveText("4/364 ngày · 1 bỏ qua");
  await expect(page.getByTestId("streak")).toHaveText("1");
  await expect(page.getByTestId("longest-streak")).toHaveText("3");
  await expect(page.getByTestId("overdue-count")).toHaveText("1");

  const heatmap = page.getByTestId("heatmap");
  await expect(heatmap.locator('[data-kind="done"]')).toHaveCount(4);
  await expect(heatmap.locator('[data-kind="skipped"]')).toHaveCount(1);
  await expect(heatmap.locator('[data-kind="overdue"]')).toHaveCount(1);
  await expect(heatmap.locator('[data-kind="today"]')).toHaveCount(1);
  await expect(heatmap.locator("[data-kind]")).toHaveCount(365);

  // Bước 1 (ngày 1–…): 4 xong / (số ngày − 1 bỏ qua) > 0
  const step1 = page.getByRole("progressbar", { name: "Bước 1", exact: true });
  await expect(step1).not.toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("progressbar", { name: "Bước 2", exact: true })).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
});

test("calendar: cells coloured by status, click opens the day", async ({ page }) => {
  await seed(page);
  await page.goto("/calendar/");

  const todayCell = page.locator('a[aria-current="date"]');
  await expect(todayCell).toHaveAttribute("data-kind", "today");
  await expect(todayCell).toHaveAttribute("href", "/day/7/");

  // Ngày 6 (hôm qua) có thể thuộc tháng trước
  const yesterday = page.locator('a[href="/day/6/"]');
  if ((await yesterday.count()) === 0)
    await page.getByRole("button", { name: "‹ Tháng trước" }).click();
  await expect(yesterday).toHaveAttribute("data-kind", "done");

  // Chuyển tháng rồi quay lại tháng này
  const label = await page.getByTestId("calendar-month").textContent();
  await page.getByRole("button", { name: "Tháng sau ›" }).click();
  await expect(page.getByTestId("calendar-month")).not.toHaveText(label!);
  await page.getByRole("button", { name: "Tháng này" }).click();

  await page.locator('a[aria-current="date"]').click();
  await expect(page).toHaveURL(/\/day\/7\/$/);
});

test("calendar & progress ask for setup before onboarding", async ({ page }) => {
  await page.goto("/calendar/");
  await expect(page.getByRole("link", { name: "Thiết lập lộ trình" })).toBeVisible();
  await page.goto("/progress/");
  await expect(page.getByRole("link", { name: "Thiết lập lộ trình" })).toBeVisible();
});

test("calendar: week view lists 7 days and navigates", async ({ page }) => {
  await seed(page);
  await page.goto("/calendar/");
  await page.getByRole("button", { name: "Tuần", exact: true }).click();
  await expect(page.getByRole("button", { name: "Tuần", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  const list = page.locator("ol[aria-label^='Tuần']");
  await expect(list.locator("li")).toHaveCount(7);
  await expect(list.locator('a[aria-current="date"]')).toHaveAttribute("data-kind", "today");

  const label = await page.getByTestId("calendar-week").textContent();
  await page.getByRole("button", { name: "Tuần sau ›" }).click();
  await expect(page.getByTestId("calendar-week")).not.toHaveText(label!);
  await page.getByRole("button", { name: "Tuần này" }).click();
  await expect(page.getByTestId("calendar-week")).toHaveText(label!);

  await list.locator('a[aria-current="date"]').click();
  await expect(page).toHaveURL(/\/day\/\d+\/$/);
});
