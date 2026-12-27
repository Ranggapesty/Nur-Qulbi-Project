import EmbeddedPostgres from "embedded-postgres";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { mkdtemp, rm } from "node:fs/promises";

const BACKEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FRONTEND = path.resolve(BACKEND, "..", "frontend");
const API_PORT = Number(process.env.AUDIT_API_PORT || 4401);
const PG_PORT = Number(process.env.AUDIT_PG_PORT || 55434);
const WEB_PORT = Number(process.env.AUDIT_WEB_PORT || 3101);
const DB_USER = "nurqulbi";
const DB_PASS = "nurqulbi_secret";
const DB_NAME = "nurqulbi";
const ADMIN_USERNAME = "e2e-admin";
const ADMIN_PASSWORD = "e2e-only-password-change-me";
const TEMP_ROOT = await mkdtemp(path.join(os.tmpdir(), "nurqulbi-audit-"));
const DATABASE_URL = `postgresql://${DB_USER}:${DB_PASS}@localhost:${PG_PORT}/${DB_NAME}`;

const pg = new EmbeddedPostgres({
  databaseDir: path.join(TEMP_ROOT, "postgres"),
  user: DB_USER,
  password: DB_PASS,
  port: PG_PORT,
  persistent: false,
});

let apiProc = null;
let webProc = null;

function run(command, args, { cwd, env = process.env, label } = {}) {
  console.log(`\n>> ${label || `${command} ${args.join(" ")}`}`);
  const result = spawnSync(command, args, {
    cwd,
    env,
    stdio: "inherit",
    shell: false,
  });
  if (result.status !== 0) {
    throw new Error(`${label || command} failed with code ${result.status}`);
  }
}

async function waitForHttp(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.status < 500) return true;
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  return false;
}

function killTree(child) {
  if (!child || child.killed) return;
  if (process.platform === "win32" && child.pid) {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
    });
    return;
  }
  child.kill("SIGTERM");
}

async function cleanup() {
  killTree(webProc);
  killTree(apiProc);
  try {
    await pg.stop();
    console.log(">> embedded PostgreSQL stopped");
  } catch {
    /* already stopped */
  }
  await rm(TEMP_ROOT, { recursive: true, force: true });
}

process.on("SIGINT", async () => {
  await cleanup();
  process.exit(130);
});

let exitCode = 1;
try {
  console.log("═══ STEP 1/5: start embedded PostgreSQL ═══");
  await pg.initialise();
  await pg.start();
  await pg.createDatabase(DB_NAME);

  const baseEnv = {
    ...process.env,
    NODE_ENV: "development",
    PORT: String(API_PORT),
    DATABASE_URL,
    JWT_SECRET: "audit-browser-secret-key-at-least-16-chars",
    JWT_EXPIRES_IN: "1d",
    UPLOAD_DIR: path.join(TEMP_ROOT, "uploads"),
    CORS_ORIGIN: `http://localhost:${WEB_PORT},http://127.0.0.1:${WEB_PORT}`,
    SEED_ADMIN_USERNAME: ADMIN_USERNAME,
    SEED_ADMIN_PASSWORD: ADMIN_PASSWORD,
  };

  console.log("\n═══ STEP 2/5: migrate and seed ═══");
  run(
    process.execPath,
    [path.join(BACKEND, "node_modules", "prisma", "build", "index.js"), "generate"],
    { cwd: BACKEND, env: baseEnv, label: "prisma generate" },
  );
  run(
    process.execPath,
    [path.join(BACKEND, "node_modules", "prisma", "build", "index.js"), "migrate", "deploy"],
    { cwd: BACKEND, env: baseEnv, label: "migrate deploy" },
  );
  run(
    process.execPath,
    [path.join(BACKEND, "node_modules", "tsx", "dist", "cli.mjs"), "prisma/seed.ts"],
    { cwd: BACKEND, env: baseEnv, label: "seed database" },
  );

  console.log("\n═══ STEP 3/5: start API and frontend ═══");
  apiProc = spawn(
    process.execPath,
    [path.join(BACKEND, "node_modules", "tsx", "dist", "cli.mjs"), "src/server.ts"],
    { cwd: BACKEND, env: baseEnv, stdio: ["ignore", "inherit", "inherit"] },
  );
  if (!(await waitForHttp(`http://localhost:${API_PORT}/api/health`, 30_000))) {
    throw new Error("API server did not become healthy in 30s");
  }

  const webEnv = {
    ...process.env,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PUBLIC_API_URL: `http://localhost:${API_PORT}`,
    NEXT_PUBLIC_SITE_URL: `http://localhost:${WEB_PORT}`,
    API_INTERNAL_URL: `http://localhost:${API_PORT}`,
  };

  if (process.env.AUDIT_SKIP_BUILD !== "1") {
    run(
      process.execPath,
      [path.join(FRONTEND, "node_modules", "next", "dist", "bin", "next"), "build"],
      { cwd: FRONTEND, env: webEnv, label: "next build" },
    );
  }

  webProc = spawn(
    process.execPath,
    [
      path.join(FRONTEND, "node_modules", "next", "dist", "bin", "next"),
      "start",
      "-p",
      String(WEB_PORT),
    ],
    { cwd: FRONTEND, env: webEnv, stdio: ["ignore", "inherit", "inherit"] },
  );
  if (!(await waitForHttp(`http://localhost:${WEB_PORT}/`, 45_000))) {
    throw new Error("Frontend server did not become ready in 45s");
  }
  console.log(`>> Stack ready at http://localhost:${WEB_PORT}`);

  const sharedEnv = {
    ...process.env,
    E2E_BASE_URL: `http://localhost:${WEB_PORT}`,
    E2E_ADMIN_USERNAME: ADMIN_USERNAME,
    E2E_ADMIN_PASSWORD: ADMIN_PASSWORD,
    AUDIT_BASE_URL: `http://localhost:${WEB_PORT}`,
  };

  console.log("\n═══ STEP 4/5: axe accessibility audit ═══");
  const axeResult = spawnSync(
    process.execPath,
    [
      path.join(FRONTEND, "node_modules", "@playwright", "test", "cli.js"),
      "test",
      "e2e/accessibility.spec.ts",
      "--reporter=line",
    ],
    { cwd: FRONTEND, env: sharedEnv, stdio: "inherit", shell: false },
  );

  console.log("\n═══ STEP 5/5: Lighthouse audit (mobile + desktop, median) ═══");
  const lighthouseResult = spawnSync(
    process.execPath,
    [path.join(FRONTEND, "scripts", "lighthouse-audit.mjs")],
    { cwd: FRONTEND, env: sharedEnv, stdio: "inherit", shell: false },
  );

  exitCode = axeResult.status === 0 && lighthouseResult.status === 0 ? 0 : 1;
} catch (error) {
  console.error("\nFATAL:", error.message);
  exitCode = 1;
} finally {
  await cleanup();
}
process.exit(exitCode);
