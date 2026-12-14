import { expect, test } from "@playwright/test";
test("dashboard renders core sections", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "داشبورد" })).toBeVisible();
  await expect(page.getByText("آخرین فاکتورها")).toBeVisible();
});
test("products page can open create form", async ({ page }) => {
  await page.goto("/#/products");
  await page.getByRole("button", { name: /محصول جدید/ }).click();
  await expect(
    page.getByRole("heading", { name: "افزودن محصول" }),
  ).toBeVisible();
});
test("assistant accepts demo prompt", async ({ page }) => {
  await page.goto("/#/assistant");
  await page.getByLabel("متن پیام").fill("موجودی چطور است؟");
  await page.getByRole("button", { name: /ارسال پیام/ }).click();
  await expect(page.getByText("موجودی چطور است؟")).toBeVisible();
});

test("service announcements can be created manually", async ({ page }) => {
  await page.goto("/#/service-announcements");
  await page.getByRole("button", { name: /ثبت دستی/ }).click();
  await page.getByLabel("عنوان اعلام خدمات").fill("اعلام خدمات آزمایشی");
  await page.getByLabel("عنوان خدمت").fill("تعمیر قالب");
  await page.getByLabel("مبلغ واحد (تومان)").fill("250000");
  await page.getByRole("button", { name: /ثبت اعلام خدمات/ }).click();
  await expect(page.getByText("اعلام خدمات آزمایشی")).toBeVisible();
  await expect(page.getByText("تعمیر قالب")).toBeVisible();
});
