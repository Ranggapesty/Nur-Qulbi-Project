/**
 * Dev server: embedded PostgreSQL + API, keeps running until Ctrl+C.
 * Run: npm run dev:local
 */
import "dotenv/config";
import EmbeddedPostgres from "embedded-postgres";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4000;
const PG_PORT = 5432;
const DB_USER = "nurqulbi";
const DB_PASS = "nurqulbi_secret";
const DB_NAME = "nurqulbi";
const DATABASE_URL = `postgresql://${DB_USER}:${DB_PASS}@localhost:${PG_PORT}/${DB_NAME}`;
const ENV = {
  ...process.env,
  NODE_ENV: "development",
  PORT: String(PORT),
  DATABASE_URL,
  JWT_SECRET: "dev-local-secret-key-at-least-16-chars",
  JWT_EXPIRES_IN: "1d",
  UPLOAD_DIR: "./uploads",
  CORS_ORIGIN: "http://localhost:3000",
  SEED_ADMIN_USERNAME: "admin",
  SEED_ADMIN_PASSWORD: "admin123",
};

function run(scriptArgs, label) {
  const [script, ...args] = scriptArgs;
  console.log(`\n>> ${label}: node ${scriptArgs.join(" ")}`);
  const r = spawnSync(process.execPath, [script, ...args], {
    cwd: ROOT,
    env: ENV,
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

const pg = new EmbeddedPostgres({
  databaseDir: path.join(ROOT, ".pgdata-dev"),
  user: DB_USER,
  password: DB_PASS,
  port: PG_PORT,
  persistent: false,
});

let serverProc = null;

async function cleanup() {
  console.log("\n>> shutting down...");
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
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

try {
  console.log("═══ 1/4: embedded PostgreSQL ═══");
  await pg.initialise();
  await pg.start();
  await pg.createDatabase(DB_NAME);
  console.log(`>> postgres ready on :${PG_PORT}`);

  console.log("\n═══ 2/4: prisma db push ═══");
  run(
    [path.join(ROOT, "node_modules", "prisma", "build", "index.js"), "db", "push", "--skip-generate"],
    "db push"
  );

  console.log("\n═══ 3/4: seed ═══");
  run([path.join(ROOT, "node_modules", "tsx", "dist", "cli.mjs"), "prisma/seed.ts"], "seed");

  console.log("\n═══ 4/4: start API ═══");
  serverProc = spawn(
    process.execPath,
    [path.join(ROOT, "node_modules", "tsx", "dist", "cli.mjs"), "src/server.ts"],
    { cwd: ROOT, env: ENV, stdio: ["ignore", "inherit", "inherit"] }
  );

  const healthy = await waitForHealth();
  if (!healthy) throw new Error("API server did not become healthy in 30s");

  console.log("\n──────────────────────────────────────────");
  console.log(`  API running:  http://localhost:${PORT}/api`);
  console.log("  Admin account seeded with development-only credentials.");
  console.log("  Press Ctrl+C to stop.");
  console.log("──────────────────────────────────────────\n");
} catch (err) {
  console.error("\nFATAL:", err.message);
  await cleanup();
  process.exit(1);
}
