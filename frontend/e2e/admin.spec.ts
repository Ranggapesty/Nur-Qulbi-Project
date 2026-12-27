import { expect, test } from "@playwright/test";
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  blockExternalRequests,
  expectNoPageErrors,
  loginViaUi,
  trackPageErrors,
  useFreshClientIp,
} from "./helpers";

test.describe("admin authentication and product management", () => {
  let pageErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    await blockExternalRequests(page);
    await useFreshClientIp(page);
    pageErrors = trackPageErrors(page);
  });

  test.afterEach(() => {
    expectNoPageErrors(pageErrors);
  });

  test("guards the dashboard and rejects invalid credentials", async ({ page }) => {
    await page.goto("/dashboard/products");
    await expect(page).toHaveURL(/\/login$/);

    await page.locator('input[name="username"]').fill(ADMIN_USERNAME);
    await page.locator('input[name="password"]').fill("wrong-password");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page.getByText("Username atau kata sandi salah.")).toBeVisible();

    await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("creates, publishes, edits, and deletes a product through the admin UI", async ({
    page,
  }) => {
    const productName = `E2E Paket ${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await loginViaUi(page);
    await page.goto("/dashboard/products");

    await expect(page.getByRole("heading", { name: "Produk", exact: true })).toBeVisible();
    await expect(page.getByText("Paket Nasi Kotak Standar")).toBeVisible();

    await page.getByRole("button", { name: /Tambah produk/ }).first().click();
    const createDialog = page.getByRole("dialog", { name: "Tambah produk" });
    await createDialog.getByLabel("Nama produk").fill(productName);
    await createDialog.getByLabel("Kategori").selectOption("snack");
    await createDialog.getByLabel("Harga (Rp)").fill("27500");
    await createDialog.getByLabel("Deskripsi").fill("Dibuat oleh E2E browser test");
    await createDialog
      .getByLabel("Minimal Pesanan (porsi/box/paket)")
      .fill("10");
    await createDialog
      .locator('input[type="file"]')
      .setInputFiles("e2e/fixtures/sample.png");
    await expect(createDialog.getByText("Pratinjau hasil filter")).toBeVisible({
      timeout: 20_000,
    });
    await createDialog.getByRole("button", { name: "Simpan produk" }).click();
    await expect(page.getByRole("status")).toContainText("Produk ditambahkan.");
    await expect(createDialog).toHaveCount(0);

    const row = page.locator("tbody tr", { hasText: productName });
    await expect(row).toBeVisible();
    await expect(row.getByText("Snack", { exact: true })).toBeVisible();
    await expect(row.getByText(/Rp\s*27\.500/)).toBeVisible();
    await expect(row.getByRole("img", { name: productName })).toHaveAttribute(
      "src",
      /\/uploads\/.+\.webp$/,
    );

    await page.goto(`/products?q=${encodeURIComponent(productName)}`);
    await expect(page.getByRole("heading", { name: productName })).toBeVisible();
    await expect(page.getByRole("img", { name: productName })).toHaveAttribute(
      "src",
      /\/uploads\/.+\.webp$/,
    );

    await page.goto("/dashboard/products");
    const publishedRow = page.locator("tbody tr", { hasText: productName });
    await expect(publishedRow).toBeVisible();
    await publishedRow.getByRole("button", { name: "Edit" }).click();
    const editDialog = page.getByRole("dialog", { name: `Edit Produk: ${productName}` });
    await editDialog.getByLabel("Harga (Rp)").fill("31000");
    await editDialog.getByRole("button", { name: "Simpan perubahan" }).click();
    await expect(page.getByRole("status")).toContainText("Produk diperbarui.");
    await expect(editDialog).toHaveCount(0);
    await expect(
      page.locator("tbody tr", { hasText: productName }).getByText(/Rp\s*31\.000/),
    ).toBeVisible();

    await page
      .getByRole("button", { name: `Hapus produk ${productName}` })
      .click();
    const deleteDialog = page.getByRole("dialog", { name: "Hapus produk?" });
    await deleteDialog.getByRole("button", { name: "Hapus", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Produk berhasil dihapus.");
    await expect(page.locator("tbody tr", { hasText: productName })).toHaveCount(0);
  });
});
