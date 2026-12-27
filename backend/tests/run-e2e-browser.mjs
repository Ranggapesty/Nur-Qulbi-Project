import EmbeddedPostgres from "embedded-postgres";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { mkdtemp, rm } from "node:fs/promises";

const BACKEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FRONTEND = path.resolve(BACKEND, "..", "frontend");
const API_PORT = Number(process.env.E2E_API_PORT || 4400);
const PG_PORT = Number(process.env.E2E_PG_PORT || 55433);
const WEB_PORT = Number(process.env.E2E_WEB_PORT || 3100);
const REPEAT = process.env.E2E_REPEAT || "3";
const DB_USER = "nurqulbi";
const DB_PASS = "nurqulbi_secret";
const DB_NAME = "nurqulbi";
const ADMIN_USERNAME = "e2e-admin";
const ADMIN_PASSWORD = "e2e-only-password-change-me";
const RESET_EMAIL = "e2e-reset@example.test";
const MAILPIT_NAME = `nurqulbi-mailpit-${process.pid}`;
const TEMP_ROOT = await mkdtemp(path.join(os.tmpdir(), "nurqulbi-browser-e2e-"));
const DATABASE_URL = `postgresql://${DB_USER}:${DB_PASS}@localhost:${PG_PORT}/${DB_NAME}`;

const pg = new EmbeddedPostgres({
  databaseDir: path.join(TEMP_ROOT, "postgres"),
  user: DB_USER,
  password: DB_PASS,
  port: PG_PORT,
  persistent: false,
});

let mailpitStarted = false;
let apiProc = null;
let webProc = null;
let smtpPort = 1025;
let mailpitUrl = "http://127.0.0.1:8025";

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

function docker(args) {
  const result = spawnSync("docker", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.status !== 0) {
    throw new Error(`docker ${args.join(" ")} failed: ${result.stderr || result.stdout}`);
  }
  return (result.stdout || "").trim();
}

function mappedPort(containerId, containerPort) {
  const output = docker(["port", containerId, containerPort]);
  const match = output.match(/:(\d+)\s*$/m);
  if (!match) throw new Error(`Cannot resolve mapped port for ${containerPort}: ${output}`);
  return Number(match[1]);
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
  if (mailpitStarted) {
    try {
      docker(["rm", "-f", MAILPIT_NAME]);
    } catch {
      /* container already removed */
    }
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
  console.log("═══ STEP 1/7: start Mailpit ═══");
  const containerId = docker([
    "run",
    "--rm",
    "-d",
    "--name",
    MAILPIT_NAME,
    "-p",
    "127.0.0.1::1025",
    "-p",
    "127.0.0.1::8025",
    "axllent/mailpit",
  ]);
  mailpitStarted = true;
  smtpPort = mappedPort(containerId, "1025/tcp");
  const webPort = mappedPort(containerId, "8025/tcp");
  mailpitUrl = `http://127.0.0.1:${webPort}`;
  if (!(await waitForHttp(`${mailpitUrl}/api/v1/messages`))) {
    throw new Error("Mailpit did not become ready in 30s");
  }
  console.log(`>> Mailpit SMTP :${smtpPort}, API ${mailpitUrl}`);

  console.log("\n═══ STEP 2/7: start embedded PostgreSQL ═══");
  await pg.initialise();
  await pg.start();
  await pg.createDatabase(DB_NAME);
  console.log(`>> postgres ready on :${PG_PORT}`);

  const baseEnv = {
    ...process.env,
    NODE_ENV: "development",
    PORT: String(API_PORT),
    DATABASE_URL,
    JWT_SECRET: "e2e-browser-secret-key-at-least-16-chars",
    JWT_EXPIRES_IN: "1d",
    UPLOAD_DIR: path.join(TEMP_ROOT, "uploads"),
    CORS_ORIGIN: `http://localhost:${WEB_PORT},http://127.0.0.1:${WEB_PORT}`,
    SEED_ADMIN_USERNAME: ADMIN_USERNAME,
    SEED_ADMIN_PASSWORD: ADMIN_PASSWORD,
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: String(smtpPort),
    SMTP_USER: "e2e-sender@example.test",
    SMTP_PASS: "e2e-only-smtp-pass",
    SMTP_FROM: "e2e-sender@example.test",
    RESET_EMAIL_TO: RESET_EMAIL,
  };

  console.log("\n═══ STEP 3/7: migrate and seed ═══");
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

  console.log("\n═══ STEP 4/7: start API server ═══");
  apiProc = spawn(
    process.execPath,
    [path.join(BACKEND, "node_modules", "tsx", "dist", "cli.mjs"), "src/server.ts"],
    { cwd: BACKEND, env: baseEnv, stdio: ["ignore", "inherit", "inherit"] },
  );
  if (!(await waitForHttp(`http://localhost:${API_PORT}/api/health`, 30_000))) {
    throw new Error("API server did not become healthy in 30s");
  }
  console.log(`>> API healthy on http://localhost:${API_PORT}/api`);

  const webEnv = {
    ...process.env,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PUBLIC_API_URL: `http://localhost:${API_PORT}`,
    NEXT_PUBLIC_SITE_URL: `http://localhost:${WEB_PORT}`,
    API_INTERNAL_URL: `http://localhost:${API_PORT}`,
  };

  if (process.env.E2E_SKIP_BUILD !== "1") {
    console.log("\n═══ STEP 5/7: build frontend ═══");
    run(
      process.execPath,
      [path.join(FRONTEND, "node_modules", "next", "dist", "bin", "next"), "build"],
      { cwd: FRONTEND, env: webEnv, label: "next build" },
    );
  }

  console.log("\n═══ STEP 6/7: start frontend ═══");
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

  console.log(`\n═══ STEP 7/7: run Playwright (${REPEAT}x repeat) ═══`);
  const playwrightArgs = [
    path.join(FRONTEND, "node_modules", "@playwright", "test", "cli.js"),
    "test",
    `--repeat-each=${REPEAT}`,
    ...process.argv.slice(2),
  ];
  const result = spawnSync(process.execPath, playwrightArgs, {
    cwd: FRONTEND,
    env: {
      ...process.env,
      E2E_BASE_URL: `http://localhost:${WEB_PORT}`,
      E2E_API_URL: `http://localhost:${API_PORT}`,
      E2E_MAILPIT_URL: mailpitUrl,
      E2E_ADMIN_USERNAME: ADMIN_USERNAME,
      E2E_ADMIN_PASSWORD: ADMIN_PASSWORD,
    },
    stdio: "inherit",
    shell: false,
  });
  exitCode = result.status ?? 1;
} catch (error) {
  console.error("\nFATAL:", error.message);
  exitCode = 1;
} finally {
  await cleanup();
}
process.exit(exitCode);
