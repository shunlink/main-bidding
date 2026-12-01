import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const wrangler = fileURLToPath(new URL("../node_modules/wrangler/bin/wrangler.js", import.meta.url));
const args = [wrangler, "dev", "--config", "dist/server/wrangler.json", "--ip", "0.0.0.0", "--port", "3000", "--local", "--persist-to", ".wrangler/state", "--show-interactive-dev-session=false"];

for (const key of ["WEBMAIL_HRITESH_HASH", "WEBMAIL_GAURAV_HASH", "WEBMAIL_SUUNIL_HASH", "WEBMAIL_FOUNDER_HASH", "RESEND_API_KEY", "RESEND_WEBHOOK_SECRET"]) {
  if (process.env[key]) args.push("--var", `${key}:${process.env[key]}`);
}

const child = spawn(process.execPath, args, { stdio: "inherit", env: process.env });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code, signal) => process.exitCode = signal ? 1 : code ?? 1);
