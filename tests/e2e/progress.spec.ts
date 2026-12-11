import { expect, test, type Page } from "@playwright/test";

function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

async function onboard(page: Page, startDate: string) {
  await page.goto("/today/");
  await expect(page.getByRole("heading", { name: "Bắt đầu lộ trình" })).toBeVisible();
  await page.getByLabel("1. Ngày bắt đầu").fill(startDate);
  await page.getByLabel("2. Hướng đi (track)").selectOption("builder");
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  await expect(page.getByRole("heading", { name: "Hôm nay", level: 1 })).toBeVisible();
}

test("today: checklist + complete day persist after reload", async ({ page }) => {
  await onboard(page, isoDaysAgo(0));

  await expect(page.locator("#today-lesson")).toContainText("Vector và ma trận");
  await expect(page.getByText("Ngày 1/365", { exact: false })).toBeVisible();
  await expect(page.getByTestId("overdue-count")).toHaveText("0");

  await page.getByRole("checkbox", { name: "Học" }).check();
  await page.getByRole("button", { name: "Hoàn thành ngày" }).click();
  await expect(page.getByTestId("day-status").first()).toHaveText("Đã hoàn thành");

  await page.reload();
  await expect(page.getByTestId("day-status").first()).toHaveText("Đã hoàn thành");
  await expect(page.getByRole("checkbox", { name: "Học" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Thực hành" })).not.toBeChecked();
  await expect(page.getByTestId("streak")).toHaveText("1");
  await expect(page.getByText("Ngày mai", { exact: false })).toBeVisible();

  await page.goto("/");
  // Onboarding chọn track builder nên Tổng quan đang lọc; bật lại "Tất cả".
  await page.getByRole("button", { name: "Tất cả", exact: true }).click();
  const step1 = page.getByRole("progressbar", { name: "Tiến độ bước 1", exact: true });
  await expect(step1).not.toHaveAttribute("aria-valuenow", "0");
  await expect(
    page.getByRole("progressbar", { name: "Tiến độ bước 2", exact: true }),
  ).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByText("1 ngày đã xong")).toBeVisible();
});

test("today: overdue days and reschedule", async ({ page }) => {
  await onboard(page, isoDaysAgo(3));
  await expect(page.getByText("Ngày 4/365", { exact: false })).toBeVisible();
  await expect(page.getByTestId("overdue-count")).toHaveText("3");

  await page.getByRole("button", { name: "Dồn lịch 3 ngày" }).click();
  await expect(page.getByTestId("overdue-count")).toHaveText("0");
  await expect(page.getByText("Ngày 1/365", { exact: false })).toBeVisible();

  await page.reload();
  await expect(page.getByText("Ngày 1/365", { exact: false })).toBeVisible();
});

test("today: skip overdue days keeps the schedule", async ({ page }) => {
  await onboard(page, isoDaysAgo(3));
  await expect(page.getByTestId("overdue-count")).toHaveText("3");

  await page.getByRole("button", { name: "Bỏ qua ngày ít quan trọng…" }).click();
  const boxes = page.locator("#skip-panel").getByRole("checkbox");
  await expect(boxes).toHaveCount(3);
  await boxes.nth(1).uncheck();
  await page.getByRole("button", { name: "Bỏ qua 2 ngày đã chọn" }).click();

  await expect(page.getByTestId("overdue-count")).toHaveText("1");
  await expect(page.getByText("Ngày 4/365", { exact: false })).toBeVisible();
  await page.goto("/day/2/");
  await expect(page.getByTestId("day-status")).toHaveText("Chưa học");
  await page.goto("/day/1/");
  await expect(page.getByTestId("day-status")).toHaveText("Đã bỏ qua");
});

test("day page: skip status and Markdown note persist after reload", async ({ page }) => {
  await page.goto("/day/10/");
  await page.getByRole("button", { name: "Bỏ qua" }).click();
  await expect(page.getByTestId("day-status")).toHaveText("Đã bỏ qua");

  await page.getByLabel("Nội dung ghi chú (Markdown)").fill("Đã học **rất kỹ**\n\n- ý 1");
  await page.reload();

  await expect(page.getByTestId("day-status")).toHaveText("Đã bỏ qua");
  const preview = page.getByTestId("note-preview");
  await expect(preview.locator("strong")).toHaveText("rất kỹ");
  await expect(preview.locator("li")).toHaveText("ý 1");

  await page.getByRole("button", { name: "Đánh dấu chưa học" }).click();
  await expect(page.getByTestId("day-status")).toHaveText("Chưa học");
});

test("step page: skip whole topic, then undo", async ({ page }) => {
  await onboard(page, isoDaysAgo(0));
  await page.goto("/steps/2/");
  const counts = page.getByTestId("step-status-counts");
  await expect(counts).toHaveText("Đã học 0 · Bỏ qua 0 · Còn lại 20");

  await page.getByRole("button", { name: "Đánh dấu bỏ qua chủ đề này" }).click();
  await page.getByRole("button", { name: "Xác nhận bỏ qua" }).click();
  await expect(counts).toHaveText("Đã học 0 · Bỏ qua 20 · Còn lại 0");

  await page.reload();
  await expect(counts).toHaveText("Đã học 0 · Bỏ qua 20 · Còn lại 0");

  await page.getByRole("button", { name: "Hoàn tác bỏ qua" }).click();
  await expect(counts).toHaveText("Đã học 0 · Bỏ qua 0 · Còn lại 20");
});
