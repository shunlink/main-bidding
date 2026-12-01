import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const port = Number(process.env.TEST_PORT || 3456);
const baseUrl = `http://127.0.0.1:${port}`;

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      shell: process.platform === "win32",
      ...options,
    });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`))));
  });
}

async function waitForServer() {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/`);
      if (response.ok) return;
    } catch {
      // retry
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Timed out waiting for Next.js at ${baseUrl}`);
}

await run("npm", ["run", "build"], { env: process.env });

const nextBin = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const server = spawn(process.execPath, [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"], {
  stdio: "inherit",
  env: { ...process.env, PORT: String(port), HOSTNAME: "127.0.0.1" },
});

let testsFailed = false;
try {
  await waitForServer();
  await run(process.execPath, ["--test", "tests/rendered-html.test.mjs", "tests/resend-helpers.test.mjs"], {
    env: { ...process.env, TEST_BASE_URL: baseUrl },
    shell: false,
  });
} catch (error) {
  testsFailed = true;
  console.error(error);
} finally {
  server.kill("SIGTERM");
}

process.exit(testsFailed ? 1 : 0);
