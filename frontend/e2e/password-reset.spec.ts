import { expect, test, type APIRequestContext } from "@playwright/test";
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  MAILPIT_URL,
  blockExternalRequests,
  expectNoPageErrors,
  trackPageErrors,
  useFreshClientIp,
} from "./helpers";

async function messageIds(request: APIRequestContext): Promise<string[]> {
  const response = await request.get(`${MAILPIT_URL}/api/v1/messages?limit=50`);
  expect(response.ok()).toBeTruthy();
  const payload = (await response.json()) as {
    messages?: Array<{ ID?: string }>;
  };
  return (payload.messages ?? [])
    .map((message) => message.ID)
    .filter((id): id is string => Boolean(id));
}

async function waitForResetCode(
  request: APIRequestContext,
  previousIds: Set<string>,
): Promise<string> {
  let code = "";

  await expect
    .poll(
      async () => {
        const ids = await messageIds(request);
        const freshId = ids.find((id) => !previousIds.has(id));
        if (!freshId) return "";
        const detailResponse = await request.get(
          `${MAILPIT_URL}/api/v1/message/${freshId}`,
        );
        if (!detailResponse.ok()) return "";
        const detail = (await detailResponse.json()) as {
          Text?: string;
          HTML?: string;
        };
        const body = detail.Text ?? detail.HTML ?? "";
        const match = body.match(/Kode verifikasi Anda:\s*(\d{6})/);
        if (!match) {
          const fallback = body.match(/\b(\d{6})\b/);
          return fallback?.[1] ?? "";
        }
        code = match[1];
        return code;
      },
      { timeout: 20_000, intervals: [250, 500, 1000] },
    )
    .not.toBe("");

  return code;
}

test.describe("password reset with Mailpit", () => {
  let pageErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    await blockExternalRequests(page);
    await useFreshClientIp(page);
    pageErrors = trackPageErrors(page);
  });

  test.afterEach(() => {
    expectNoPageErrors(pageErrors);
  });

  test("requests an OTP, verifies it from Mailpit, sets a password, and logs in again", async ({
    page,
    request,
  }) => {
    const previous = new Set(await messageIds(request));

    await page.goto("/forgot-password");
    await page.getByRole("button", { name: "Kirim Kode ke Email" }).click();
    await expect(page).toHaveURL(/\/reset-code$/);

    const code = await waitForResetCode(request, previous);
    expect(code).toMatch(/^\d{6}$/);

    const digits = code.split("");
    for (let index = 0; index < digits.length; index += 1) {
      await page.getByLabel(`Digit kode reset ${index + 1}`).fill(digits[index]);
    }
    await page.getByRole("button", { name: "Verifikasi Kode" }).click();
    await expect(page).toHaveURL(/\/reset-password$/);

    await page.locator('input[name="newPassword"]').fill(ADMIN_PASSWORD);
    await page.locator('input[name="confirmPassword"]').fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Simpan Kata Sandi Baru" }).click();
    await expect(page).toHaveURL(/\/login\?changed=1$/);
    await expect(page.getByText("Kata sandi berhasil diubah.", { exact: false })).toBeVisible();

    await page.locator('input[name="username"]').fill(ADMIN_USERNAME);
    await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });
});
