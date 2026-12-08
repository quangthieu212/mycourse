import { expect, test } from "@playwright/test";

test("overview shows 18 step cards linking to step pages", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("main ul > li a");
  await expect(cards).toHaveCount(18);
  await cards.nth(12).click();
  await expect(page).toHaveURL(/\/steps\/13\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Vector Database");
  await expect(page.getByRole("note")).toContainText("1–2");
  await expect(page.locator("tbody tr")).toHaveCount(10);
});

test("step → day → prev/next navigation", async ({ page }) => {
  await page.goto("/steps/1/");
  await page.getByRole("link", { name: "Vector và ma trận" }).click();
  await expect(page).toHaveURL(/\/day\/1\/$/);
  await expect(page.getByRole("link", { name: /Ngày 0/ })).toHaveCount(0);

  await page.getByRole("link", { name: "Ngày 2 →" }).click();
  await expect(page).toHaveURL(/\/day\/2\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nhân ma trận và chuyển vị");

  await page.getByRole("link", { name: "← Ngày 1" }).click();
  await expect(page).toHaveURL(/\/day\/1\/$/);
});

test("last day has no next link and shows project label", async ({ page }) => {
  await page.goto("/day/365/");
  await expect(page.getByText("Dự án: Agent")).toBeVisible();
  await expect(page.getByRole("link", { name: "← Ngày 364" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ngày 366/ })).toHaveCount(0);
});

test("all 365 day pages and 18 step pages are exported", async ({ request }, info) => {
  test.skip(info.project.name !== "chromium", "chạy một lần là đủ");
  for (let no = 1; no <= 18; no++) {
    const res = await request.get(`/steps/${no}/`);
    expect(res.status(), `step ${no}`).toBe(200);
  }
  for (let no = 1; no <= 365; no++) {
    const res = await request.get(`/day/${no}/`);
    expect(res.status(), `day ${no}`).toBe(200);
    expect(await res.text()).toContain(`Ngày ${no}/365`);
  }
});
