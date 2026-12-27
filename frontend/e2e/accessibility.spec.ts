import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  blockExternalRequests,
  loginViaUi,
  useFreshClientIp,
} from "./helpers";

interface Finding {
  page: string;
  id: string;
  impact: string | null | undefined;
  help: string;
  nodes: number;
  targets: Array<unknown>;
}

const PUBLIC_PAGES = [
  "/",
  "/products",
  "/products/paket-nasi-kotak-standar",
  "/about",
  "/gallery",
  "/contact",
  "/login",
  "/forgot-password",
];

test("key public and admin pages have no serious or critical axe violations", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await blockExternalRequests(page);
  await useFreshClientIp(page);

  const findings: Finding[] = [];
  const pages = [...PUBLIC_PAGES, "/dashboard/products"];

  for (const path of pages) {
    if (path === "/dashboard/products") {
      await loginViaUi(page);
    }
    const response = await page.goto(path);
    expect(response?.status()).toBeLessThan(400);
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    for (const violation of results.violations) {
      findings.push({
        page: path,
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        nodes: violation.nodes.length,
        targets: violation.nodes.slice(0, 3).map((node) => node.target),
      });
    }
  }

  console.log("AXE_FINDINGS", JSON.stringify(findings));
  const serious = findings.filter(
    (finding) => finding.impact === "critical" || finding.impact === "serious",
  );
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
});
