import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE_URL = (process.env.AUDIT_BASE_URL || "http://localhost:3100").replace(/\/+$/, "");
const RUNS = Number(process.env.AUDIT_RUNS || 3);
const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "reports");
const PAGE_DEFINITIONS = [
  { name: "home", path: "/" },
  { name: "products", path: "/products" },
  { name: "product-detail", path: "/products/paket-nasi-kotak-standar" },
  { name: "contact", path: "/contact" },
  { name: "login", path: "/login" },
];
const selectedPages = process.env.AUDIT_PAGES
  ?.split(",")
  .map((name) => name.trim())
  .filter(Boolean);
const PAGES = selectedPages?.length
  ? PAGE_DEFINITIONS.filter((page) => selectedPages.includes(page.name))
  : PAGE_DEFINITIONS;
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const FORM_FACTORS = ["mobile", "desktop"];
const desktopConfig = (
  await import("lighthouse/core/config/desktop-config.js")
).default;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function findLcpElement(audits) {
  const candidates = [
    audits["lcp-breakdown-insight"],
    audits["largest-contentful-paint-element"],
  ];
  for (const audit of candidates) {
    const items = audit?.details?.items ?? [];
    for (const item of items) {
      if (item?.type === "node") return item.node ?? item;
      if (item?.node) return item.node;
      if (Array.isArray(item?.items)) {
        const node = item.items.find(
          (entry) => entry?.node || entry?.type === "node",
        );
        if (node) return node.node ?? node;
      }
    }
  }
  return null;
}

function summarizeLhr(lhr) {
  const scores = Object.fromEntries(
    CATEGORIES.map((category) => [
      category,
      Math.round((lhr.categories[category]?.score ?? 0) * 100),
    ]),
  );
  const audits = lhr.audits;
  const lcpElement = findLcpElement(audits);
  const failedAudits = Object.values(audits)
    .filter(
      (audit) =>
        audit.score !== null &&
        audit.score < 1 &&
        !["notApplicable", "manual", "informative"].includes(audit.scoreDisplayMode),
    )
    .sort((a, b) => (a.score ?? 1) - (b.score ?? 1))
    .slice(0, 12)
    .map((audit) => ({
      id: audit.id,
      title: audit.title,
      score: audit.score,
      displayValue: audit.displayValue ?? null,
    }));

  return {
    scores,
    metrics: {
      fcpMs: Math.round(audits["first-contentful-paint"]?.numericValue ?? 0),
      lcpMs: Math.round(audits["largest-contentful-paint"]?.numericValue ?? 0),
      cls: Number((audits["cumulative-layout-shift"]?.numericValue ?? 0).toFixed(3)),
      tbtMs: Math.round(audits["total-blocking-time"]?.numericValue ?? 0),
      speedIndexMs: Math.round(audits["speed-index"]?.numericValue ?? 0),
    },
    lcpElement: lcpElement
      ? {
          selector: lcpElement.selector ?? null,
          snippet: lcpElement.snippet ?? null,
          nodeLabel: lcpElement.nodeLabel ?? null,
        }
      : null,
    failedAudits,
  };
}

async function runLighthouse(url, formFactor, label) {
  const chrome = await chromeLauncher.launch({
    chromePath: chromium.executablePath(),
    chromeFlags: [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
    ],
    logLevel: "silent",
  });

  try {
    const result = await lighthouse(
      url,
      {
        port: chrome.port,
        output: "json",
        logLevel: "error",
        onlyCategories: CATEGORIES,
      },
      formFactor === "desktop" ? desktopConfig : undefined,
    );
    if (!result?.lhr) {
      throw new Error(`Lighthouse returned no report for ${url} (${formFactor})`);
    }
    if (process.env.AUDIT_SAVE_LHR === "1") {
      await mkdir(OUT_DIR, { recursive: true });
      await writeFile(
        path.join(OUT_DIR, `lhr-${label}.json`),
        JSON.stringify(result.lhr),
      );
    }
    return summarizeLhr(result.lhr);
  } finally {
    await chrome.kill();
  }
}

const summary = {
  baseUrl: BASE_URL,
  runsPerPage: RUNS,
  generatedAt: new Date().toISOString(),
  results: [],
};

for (const pageInfo of PAGES) {
  const url = `${BASE_URL}${pageInfo.path}`;
  for (const formFactor of FORM_FACTORS) {
    const runs = [];
    for (let run = 1; run <= RUNS; run += 1) {
      process.stdout.write(
        `Lighthouse ${pageInfo.name} ${formFactor} run ${run}/${RUNS}... `,
      );
      const result = await runLighthouse(
        url,
        formFactor,
        `${pageInfo.name}-${formFactor}-${run}`,
      );
      runs.push(result);
      console.log(
        `perf=${result.scores.performance} a11y=${result.scores.accessibility} seo=${result.scores.seo}`,
      );
    }

    const medians = {
      scores: Object.fromEntries(
        CATEGORIES.map((category) => [
          category,
          median(runs.map((run) => run.scores[category])),
        ]),
      ),
      metrics: Object.fromEntries(
        ["fcpMs", "lcpMs", "cls", "tbtMs", "speedIndexMs"].map((metric) => [
          metric,
          median(runs.map((run) => run.metrics[metric])),
        ]),
      ),
    };
    const medianRun = runs.reduce((closest, run) =>
      Math.abs(run.scores.performance - medians.scores.performance) <
      Math.abs(closest.scores.performance - medians.scores.performance)
        ? run
        : closest,
    );

    summary.results.push({
      page: pageInfo.name,
      path: pageInfo.path,
      formFactor,
      medians,
      runs,
      lcpElement: medianRun.lcpElement,
      failedAudits: medianRun.failedAudits,
    });

    console.log(
      `\n${pageInfo.name} [${formFactor}] median: perf=${medians.scores.performance} a11y=${medians.scores.accessibility} best-practices=${medians.scores["best-practices"]} seo=${medians.scores.seo} | LCP=${medians.metrics.lcpMs}ms CLS=${medians.metrics.cls} TBT=${medians.metrics.tbtMs}ms\n` +
        `  LCP element: ${medianRun.lcpElement?.snippet ?? "unknown"}\n` +
        medianRun.failedAudits
          .slice(0, 6)
          .map((audit) => `  - ${audit.id}: ${audit.displayValue ?? audit.score}`)
          .join("\n") +
        "\n",
    );
  }
}

await mkdir(OUT_DIR, { recursive: true });
const outputPath = path.join(OUT_DIR, "lighthouse-summary.json");
await writeFile(outputPath, JSON.stringify(summary, null, 2));
console.log(`Lighthouse summary written to ${outputPath}`);
