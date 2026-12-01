import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const biddingDir = path.join(root, "bidding");

// --prod serves existing production builds (`npm run build` in both apps first).
const prod = process.argv.includes("--prod");
const script = prod ? "start" : "dev";

const SITE_PORT = process.env.SITE_PORT ?? "3001";
// bidding/package.json already pins --port 3002; only pass a flag when overriding it.
const BIDDING_PORT = process.env.BIDDING_PORT ?? "3002";
const biddingUrl = process.env.BIDDING_DEV_URL ?? `http://127.0.0.1:${BIDDING_PORT}`;

/** @param {string} filePath */
function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }
  const out = {};
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const eq = trimmed.indexOf("=");
    if (eq === -1) {
      continue;
    }
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/** Docker Desktop on Windows: `localhost` can fail for Prisma while 127.0.0.1 works. */
function normalizeDatabaseUrl(url) {
  if (!url) {
    return url;
  }
  return url.replace(/@localhost(?=[:/])/g, "@127.0.0.1");
}

function biddingChildEnv() {
  const fromFiles = {
    ...loadDotEnv(path.join(biddingDir, ".env")),
    ...loadDotEnv(path.join(biddingDir, ".env.local")),
  };
  const databaseUrl = normalizeDatabaseUrl(
    fromFiles.DATABASE_URL ?? process.env.DATABASE_URL,
  );
  return {
    ...process.env,
    ...fromFiles,
    ...(databaseUrl ? { DATABASE_URL: databaseUrl } : {}),
    BIDDING_ALLOW_LOCAL_KYC_STORAGE:
      process.env.BIDDING_ALLOW_LOCAL_KYC_STORAGE ?? "true",
  };
}

/**
 * Wait until the bidding app accepts HTTP (avoids proxy ECONNRESET while Next is still booting).
 * @param {string} url
 */
async function waitForBiddingReady(url, { timeoutMs = 180_000, intervalMs = 750 } = {}) {
  const started = Date.now();
  const probe = `${url.replace(/\/$/, "")}/bidding`;
  process.stdout.write(`\n  Waiting for bidding at ${probe} …\n`);

  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(probe, { redirect: "manual" });
      if (res.status < 500) {
        process.stdout.write(`  Bidding is up (HTTP ${res.status}).\n\n`);
        return;
      }
    } catch {
      // still booting
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error(`Timed out after ${timeoutMs}ms waiting for bidding at ${probe}`);
}

const children = [];

function spawnBidding() {
  const child = spawn(
    "npm",
    ["run", script, ...(process.env.BIDDING_PORT ? ["--", "--port", BIDDING_PORT] : [])],
    {
      cwd: biddingDir,
      stdio: "inherit",
      shell: true,
      env: biddingChildEnv(),
    },
  );
  children.push(child);
  child.on("exit", (code) => {
    if (code && code !== 0) {
      shutdown(code);
    }
  });
  return child;
}

function spawnSite() {
  const child = spawn("npm", ["run", script, "--", "--port", SITE_PORT], {
    cwd: root,
    stdio: "inherit",
    shell: true,
    env: { ...process.env, BIDDING_DEV_URL: biddingUrl },
  });
  children.push(child);
  child.on("exit", (code) => {
    if (code && code !== 0) {
      shutdown(code);
    }
  });
  return child;
}

console.log(
  `\n  Website  http://localhost:${SITE_PORT}  (starts after bidding is ready)\n  Bidding  http://localhost:${SITE_PORT}/bidding  (proxied to :${BIDDING_PORT})\n`,
);

function killTree(child) {
  if (child.exitCode !== null || !child.pid) {
    return;
  }
  // With shell: true, kill() only stops the shell on Windows and orphans the Next server.
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

function shutdown(code = 0) {
  children.forEach(killTree);
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

spawnBidding();
waitForBiddingReady(biddingUrl)
  .then(() => {
    spawnSite();
  })
  .catch((err) => {
    console.error(err.message);
    shutdown(1);
  });
