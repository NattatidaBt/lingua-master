import { test, expect } from "@playwright/test";

test.describe("LinguaMaster Next.js Smoke Suite", () => {
  test("home dashboard displays stats and dual Word of the Day", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("108,133")).toBeVisible();
    await expect(page.getByText("25,000")).toBeVisible();
    await expect(page.getByText("9,574")).toBeVisible();
  });

  test("dynamic SEO route /dict/en/quixotic renders IPA stress map", async ({ page }) => {
    await page.goto("/dict/en/quixotic");
    await expect(page).toHaveTitle(/quixotic/);
    await expect(page.getByText("/kwɪkˈsɑːtɪk/")).toBeVisible();
    await expect(page.getByText("ˈsɑː")).toBeVisible();
  });

  test("dynamic SEO route /dict/zh/好 shows primary hǎo and radical decomposition", async ({ page }) => {
    await page.goto("/dict/zh/%E5%A5%BD");
    await expect(page).toHaveTitle(/hǎo/);
    await expect(page.getByText("Make Me a Hanzi")).toBeVisible();
    await page.getByRole("link", { name: /她/ }).first().click();
    await expect(page).toHaveURL(/\/dict\/zh\/%E5%A5%B9/);
  });

  test("reader computes comprehensibility score on sample Chinese text", async ({ page }) => {
    await page.goto("/reader");
    await page.getByRole("button", { name: /วิเคราะห์คำศัพท์/ }).click();
    await expect(page.getByText("Comprehensible Input Score")).toBeVisible();
  });

  test("shadowing player loads demo SRT cues", async ({ page }) => {
    await page.goto("/shadowing");
    await expect(page.getByText("ไทม์ไลน์ประโยค")).toBeVisible();
  });
});
