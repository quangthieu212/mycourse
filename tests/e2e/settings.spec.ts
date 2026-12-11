import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const KEY = "ai-roadmap:user-state:v1";

const STATE = {
  startDate: "2027-01-01",
  track: "all",
  minutesPerDay: 150,
  progress: {
    1: { status: "done", completedAt: "2027-01-01T10:00:00.000Z" },
    2: { status: "done", completedAt: "2027-01-02T10:00:00.000Z" },
    5: { status: "skipped", note: "bận" },
  },
  checklist: { 1: { learn: true, practice: true, output: true } },
  shiftDays: 0,
  hiddenSteps: [],
  reminderTime: "",
};

async function seed(page: Page, state: unknown = STATE) {
  await page.goto("/");
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(state)]);
  await page.reload();
}

test("overview: track filter hides steps but keeps progress", async ({ page }) => {
  await seed(page);
  const count = page.getByTestId("step-count");
  const all = page.getByRole("button", { name: "Tất cả", exact: true });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(count).toHaveText("18/18 bước");
  await expect(page.getByText("2 ngày đã xong · 1 ngày bỏ qua")).toBeVisible();

  await page.getByRole("button", { name: /Xây ứng dụng/ }).click();
  await expect(count).not.toHaveText("18/18 bước");
  const builderCount = await count.textContent();
  await expect(page.getByText("2 ngày đã xong · 1 ngày bỏ qua")).toBeVisible();

  await page.reload();
  await expect(count).toHaveText(builderCount!);
  await all.click();
  await expect(count).toHaveText("18/18 bước");
  await expect(page.getByText("2 ngày đã xong · 1 ngày bỏ qua")).toBeVisible();
});

test("settings: changing start date moves the calendar, keeps progress", async ({ page }) => {
  await seed(page);
  await page.goto("/settings/");
  await expect(page.getByTestId("schedule-range")).toContainText("01/01/2027 →");

  await page.getByLabel("Ngày bắt đầu").fill("2027-02-01");
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(page.getByText("Đã lưu. Tiến độ đã có được giữ nguyên.")).toBeVisible();
  await expect(page.getByTestId("schedule-range")).toContainText("01/02/2027 →");

  await page.goto("/day/2/");
  await expect(page.getByTestId("day-status")).toHaveText("Đã hoàn thành");
  await page.goto("/calendar/");
  await expect(page.getByTestId("calendar-month")).toHaveText("Tháng 2/2027");
});

test("settings: reminder time is saved and survives reload", async ({ page }) => {
  await seed(page);
  await page.goto("/settings/");
  await page.getByLabel("Bật giờ nhắc").check();
  await page.getByLabel("Giờ nhắc mỗi ngày").fill("06:45");
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(page.getByText("Đã lưu. Tiến độ đã có được giữ nguyên.")).toBeVisible();

  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
  expect(saved.reminderTime).toBe("06:45");

  await page.reload();
  await expect(page.getByLabel("Giờ nhắc mỗi ngày")).toHaveValue("06:45");
  await page.getByLabel("Bật giờ nhắc").uncheck();
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  const off = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
  expect(off.reminderTime).toBe("");
});

test("settings: export then import restores data", async ({ page }) => {
  await seed(page);
  await page.goto("/settings/");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất JSON" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^ai-roadmap-\d{4}-\d{2}-\d{2}\.json$/);
  const exported = readFileSync((await download.path())!, "utf8");
  expect(JSON.parse(exported)).toEqual(STATE);

  // Xoá dữ liệu rồi nhập lại file vừa xuất.
  await seed(page, { ...STATE, progress: {}, checklist: {} });
  await page.goto("/settings/");
  await page.getByLabel("Nhập JSON").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(exported),
  });
  await expect(page.getByText("Đã nhập dữ liệu: 2 ngày đã xong.")).toBeVisible();
  await page.goto("/progress/");
  await expect(page.getByTestId("overall-summary")).toContainText("2/");
});

test("settings: invalid import shows an error and keeps data", async ({ page }) => {
  await seed(page);
  await page.goto("/settings/");
  await page.getByLabel("Nhập JSON").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"startDate": 123}'),
  });
  await expect(page.getByRole("alert").filter({ hasText: "File" })).toHaveText(
    "File không hợp lệ. Dữ liệu hiện tại không bị thay đổi.",
  );
  await page.goto("/");
  await expect(page.getByText("2 ngày đã xong · 1 ngày bỏ qua")).toBeVisible();
});

test("dark mode toggle persists across reloads", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);

  await page.getByRole("button", { name: "Tối", exact: true }).click();
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
  await expect(page.getByRole("button", { name: "Tối", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "Theo hệ thống" }).click();
  await expect(html).not.toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveClass(/dark/);
});

test("settings: reset all data requires confirmation, then shows onboarding", async ({ page }) => {
  await seed(page);
  await page.goto("/settings/");
  await page.getByRole("button", { name: "Đặt lại toàn bộ dữ liệu…" }).click();
  await page.getByRole("button", { name: "Huỷ", exact: true }).click();
  await expect(page.getByTestId("schedule-range")).toBeVisible();

  await page.getByRole("button", { name: "Đặt lại toàn bộ dữ liệu…" }).click();
  await page.getByRole("button", { name: "Xoá dữ liệu", exact: true }).click();
  await expect(page.getByTestId("schedule-range")).toHaveCount(0);
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}"), KEY);
  expect(saved.startDate).toBe("");
  expect(saved.progress).toEqual({});
});

test("unknown route shows the 404 page", async ({ page }) => {
  const res = await page.goto("/khong-ton-tai/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Không tìm thấy trang" })).toBeVisible();
  await page.getByRole("link", { name: "Về trang tổng quan" }).click();
  await expect(page).toHaveURL(/\/$/);
});
