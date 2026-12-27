/**
 * One-shot E2E runner: embedded PostgreSQL → schema push → seed → API → tests.
 * Run: node tests/run-e2e.mjs
 */
import EmbeddedPostgres from "embedded-postgres";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { mkdtemp, rm } from "node:fs/promises";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.E2E_API_PORT || 4400);
const PG_PORT = Number(process.env.E2E_PG_PORT || 55432);
const DB_USER = "nurqulbi";
const DB_PASS = "nurqulbi_secret";
const DB_NAME = "nurqulbi";
const TEMP_ROOT = await mkdtemp(path.join(os.tmpdir(), "nurqulbi-e2e-"));
const ADMIN_USERNAME = "e2e-admin";
const ADMIN_PASSWORD = "e2e-only-password-change-me";
const DATABASE_URL = `postgresql://${DB_USER}:${DB_PASS}@localhost:${PG_PORT}/${DB_NAME}`;
const ENV = {
  ...process.env,
  NODE_ENV: "development",
  PORT: String(PORT),
  DATABASE_URL,
  JWT_SECRET: "e2e-test-secret-key-at-least-16-chars",
  JWT_EXPIRES_IN: "1d",
  UPLOAD_DIR: path.join(TEMP_ROOT, "uploads"),
  CORS_ORIGIN: "http://localhost:3000",
  SEED_ADMIN_USERNAME: ADMIN_USERNAME,
  SEED_ADMIN_PASSWORD: ADMIN_PASSWORD,
  API_ADMIN_USERNAME: ADMIN_USERNAME,
  API_ADMIN_PASSWORD: ADMIN_PASSWORD,
};

let serverProc = null;
const pg = new EmbeddedPostgres({
  databaseDir: path.join(TEMP_ROOT, "postgres"),
  user: DB_USER,
  password: DB_PASS,
  port: PG_PORT,
  persistent: false,
});

function run(scriptArgs, label, env = ENV) {
  const [script, ...args] = scriptArgs;
  console.log(`\n>> ${label}: node ${scriptArgs.join(" ")}`);
  const r = spawnSync(process.execPath, [script, ...args], {
    cwd: ROOT,
    env,
    stdio: "inherit",
    shell: false,
  });
  if (r.status !== 0) throw new Error(`${label} failed with code ${r.status}`);
}

async function waitForHealth(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://localhost:${PORT}/api/health`);
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  return false;
}

async function cleanup() {
  if (serverProc && !serverProc.killed) {
    serverProc.kill("SIGTERM");
    await sleep(1000);
    if (!serverProc.killed) serverProc.kill("SIGKILL");
  }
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
  console.log("═══ STEP 1/6: start embedded PostgreSQL ═══");
  await pg.initialise();
  await pg.start();
  await pg.createDatabase(DB_NAME);
  console.log(`>> postgres ready on :${PG_PORT}`);

  console.log("\n═══ STEP 2/6: apply database migrations ═══");
  run(
    [path.join(ROOT, "node_modules", "prisma", "build", "index.js"), "generate"],
    "prisma generate"
  );
  run(
    [path.join(ROOT, "node_modules", "prisma", "build", "index.js"), "migrate", "deploy"],
    "migrate deploy"
  );

  console.log("\n═══ STEP 3/6: seed database ═══");
  run([path.join(ROOT, "node_modules", "tsx", "dist", "cli.mjs"), "prisma/seed.ts"], "seed");
  const withoutSeedCredentials = { ...ENV };
  delete withoutSeedCredentials.SEED_ADMIN_USERNAME;
  delete withoutSeedCredentials.SEED_ADMIN_PASSWORD;
  run(
    [path.join(ROOT, "node_modules", "tsx", "dist", "cli.mjs"), "prisma/seed.ts"],
    "seed existing database without credentials",
    withoutSeedCredentials
  );
  const withDifferentSeedCredentials = {
    ...ENV,
    SEED_ADMIN_USERNAME: "should-not-apply",
    SEED_ADMIN_PASSWORD: "should-not-apply-password",
  };
  run(
    [path.join(ROOT, "node_modules", "tsx", "dist", "cli.mjs"), "prisma/seed.ts"],
    "seed existing database with different credentials",
    withDifferentSeedCredentials
  );

  console.log("\n═══ STEP 4/6: start API server ═══");
  serverProc = spawn(
    process.execPath,
    [path.join(ROOT, "node_modules", "tsx", "dist", "cli.mjs"), "src/server.ts"],
    { cwd: ROOT, env: ENV, stdio: ["ignore", "inherit", "inherit"] }
  );
  serverProc.on("exit", (code, signal) => {
    if (exitCode === 1 && code !== 0 && signal !== "SIGTERM") {
      console.log(`>> server exited unexpectedly code=${code} signal=${signal}`);
    }
  });
  const healthy = await waitForHealth();
  if (!healthy) throw new Error("API server did not become healthy in 30s");
  console.log(`>> API healthy on http://localhost:${PORT}/api`);

  console.log("\n═══ STEP 5/6: run API test suite ═══");
  const t = spawnSync(process.execPath, [path.join(ROOT, "tests", "api.test.mjs")], {
    cwd: ROOT,
    env: { ...ENV, API_URL: `http://localhost:${PORT}/api` },
    stdio: "inherit",
    shell: false,
  });
  exitCode = t.status ?? 1;

  console.log("\n═══ STEP 6/6: cleanup ═══");
} catch (err) {
  console.error("\nFATAL:", err.message);
  exitCode = 1;
} finally {
  await cleanup();
}
process.exit(exitCode);
