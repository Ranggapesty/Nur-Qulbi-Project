import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  blockExternalRequests,
  expectNoPageErrors,
  loginViaUi,
  trackPageErrors,
  useFreshClientIp,
} from "./helpers";

async function typeKeepingFocus(page: Page, locator: Locator, text: string) {
  await locator.fill("");
  await locator.click();
  await expect(locator).toBeFocused();

  for (const char of text) {
    await page.keyboard.type(char);
    await expect(locator).toBeFocused();
  }

  await expect(locator).toHaveValue(text);
}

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

  test("keeps input focus while typing in admin forms and modals", async ({ page }) => {
    await loginViaUi(page);

    await page.goto("/dashboard/content");
    await typeKeepingFocus(
      page,
      page.getByLabel("Nama usaha"),
      "Nur'Qulbi Catering",
    );
    await typeKeepingFocus(
      page,
      page.getByLabel("Tentang usaha"),
      "Catering rumahan dengan cita rasa sejak 1994.",
    );

    await page.goto("/dashboard/products");
    await page.getByRole("button", { name: /Tambah produk/ }).first().click();
    const productDialog = page.getByRole("dialog", { name: "Tambah produk" });
    await typeKeepingFocus(
      page,
      productDialog.getByLabel("Nama produk"),
      "Paket Nasi Kotak",
    );
    await typeKeepingFocus(
      page,
      productDialog.getByLabel("Deskripsi"),
      "Nasi kotak lengkap untuk acara keluarga.",
    );
    await productDialog.getByRole("button", { name: "Batal" }).click();
    await expect(productDialog).toHaveCount(0);

    await page.goto("/dashboard/gallery");
    await page.getByRole("button", { name: /Tambah foto galeri/ }).click();
    const galleryDialog = page.getByRole("dialog", { name: "Tambah foto galeri" });
    await typeKeepingFocus(
      page,
      galleryDialog.getByLabel("Keterangan foto"),
      "Dokumentasi acara keluarga",
    );
    await galleryDialog.getByRole("button", { name: "Tutup" }).click();
    await expect(galleryDialog).toHaveCount(0);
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
    await expect(createDialog.getByLabel("Harga (Rp)")).toHaveCount(0);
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
    await expect(row.getByText(/Rp\s*27\.500/)).toHaveCount(0);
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
    await editDialog.getByLabel("Deskripsi").fill("Diperbarui oleh E2E browser test");
    await editDialog
      .getByLabel("Minimal Pesanan (porsi/box/paket)")
      .fill("12");
    await editDialog.getByRole("button", { name: "Simpan perubahan" }).click();
    await expect(page.getByRole("status")).toContainText("Produk diperbarui.");
    await expect(editDialog).toHaveCount(0);

    await page.locator("tbody tr", { hasText: productName }).getByRole("button", { name: "Edit" }).click();
    const verifyDialog = page.getByRole("dialog", { name: `Edit Produk: ${productName}` });
    await expect(verifyDialog.getByLabel("Deskripsi")).toHaveValue(
      "Diperbarui oleh E2E browser test",
    );
    await expect(verifyDialog.getByLabel("Minimal Pesanan (porsi/box/paket)")).toHaveValue("12");
    await verifyDialog.getByRole("button", { name: "Batal" }).click();
    await expect(verifyDialog).toHaveCount(0);

    await page
      .getByRole("button", { name: `Hapus produk ${productName}` })
      .click();
    const deleteDialog = page.getByRole("dialog", { name: "Hapus produk?" });
    await deleteDialog.getByRole("button", { name: "Hapus", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Produk berhasil dihapus.");
    await expect(page.locator("tbody tr", { hasText: productName })).toHaveCount(0);
  });
});
