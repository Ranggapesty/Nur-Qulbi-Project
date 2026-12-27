import { expect, type Page } from "@playwright/test";

export const ADMIN_USERNAME = process.env.E2E_ADMIN_USERNAME || "e2e-admin";
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || "e2e-only-password-change-me";
export const MAILPIT_URL = process.env.E2E_MAILPIT_URL || "http://127.0.0.1:8025";

let ipSequence = 0;

export async function blockExternalRequests(page: Page): Promise<void> {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.protocol === "data:" || url.protocol === "blob:") {
      return route.continue();
    }
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
      return route.continue();
    }
    return route.abort();
  });
}

export function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

export async function useFreshClientIp(page: Page): Promise<string> {
  ipSequence += 1;
  const ip = `203.0.113.${(ipSequence % 200) + 10}`;
  await page.setExtraHTTPHeaders({ "X-Forwarded-For": ip });
  return ip;
}

export async function loginViaUi(page: Page): Promise<void> {
  await page.goto("/login");
  await page.locator('input[name="username"]').fill(ADMIN_USERNAME);
  await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export function expectNoPageErrors(errors: string[]): void {
  expect(errors).toEqual([]);
}
