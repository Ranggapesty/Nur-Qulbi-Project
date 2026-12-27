import { expect, test } from "@playwright/test";
import { blockExternalRequests, expectNoPageErrors, trackPageErrors } from "./helpers";

test.describe("public smoke", () => {
  let pageErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    await blockExternalRequests(page);
    pageErrors = trackPageErrors(page);
  });

  test.afterEach(() => {
    expectNoPageErrors(pageErrors);
  });

  test("renders home SEO metadata, catalog data, and search filtering", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Nur'Qulbi/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /http:\/\/localhost:3100\/?$/,
    );
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();

    const paketSection = page.locator("#paket");
    await expect(paketSection).toBeVisible();
    await expect(paketSection.locator("article").first()).toBeVisible();
    expect(await paketSection.locator("article").count()).toBeLessThanOrEqual(6);
    await expect(paketSection).not.toContainText(/Rp\s?\d/);
    await expect(
      paketSection.getByRole("link", { name: "Lihat katalog secara lengkap" }),
    ).toBeVisible();

    await page.goto("/products");
    await expect(page.getByRole("heading", { name: "Katalog Produk" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Paket Nasi Kotak Standar" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Kue Kering Assortment" }),
    ).toBeVisible();

    await page.getByPlaceholder("Cari produk...").fill("nasi");
    await expect(page).toHaveURL(/[?&]q=nasi/);
    await expect(
      page.getByRole("heading", { name: "Paket Nasi Kotak Standar" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Kue Kering Assortment" }),
    ).toHaveCount(0);
  });

  test("validates the contact inquiry and builds a WhatsApp link without opening an external app", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const opened: string[] = [];
      Object.defineProperty(window, "__openedUrls", { value: opened, configurable: true });
      window.open = ((url?: string | URL) => {
        opened.push(String(url));
        return null;
      }) as typeof window.open;
    });

    await page.goto("/contact");
    await expect(page.getByRole("heading", { name: "Hubungi Kami" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Chat WhatsApp/ })).toHaveAttribute(
      "href",
      /wa\.me\/6285150739030/,
    );

    await page.getByRole("button", { name: "Kirim permintaan" }).click();
    await expect(page.getByText("Nama dan nomor telepon wajib diisi.")).toBeVisible();

    const inquiryForm = page.locator("#peminat form");
    await inquiryForm.locator('input[name="name"]').fill("Siti E2E");
    await inquiryForm.locator('input[name="phone"]').fill("081234567890");
    await inquiryForm.getByRole("button", { name: "Kirim permintaan" }).click();

    const openedUrl = await page.evaluate(() => {
      const values = (window as unknown as { __openedUrls?: string[] }).__openedUrls;
      return values?.[0] ?? "";
    });
    expect(openedUrl).toContain("https://wa.me/6285150739030?text=");
    expect(decodeURIComponent(openedUrl)).toContain("Siti E2E");
  });
});
