import { Miniflare } from "miniflare";

// Exercise the same Worker runtime used by the app, not Node's separate CA store.
// No credentials or messages are sent; a 401 proves the HTTPS connection works.
const runtime = new Miniflare({
  modules: true,
  script: `export default { async fetch() {
    try {
      const response = await fetch("https://api.resend.com/emails/receiving?limit=1");
      return Response.json({ upstreamStatus: response.status });
    } catch {
      return Response.json({ error: "Worker HTTPS connection failed" }, { status: 502 });
    }
  }};`,
});
try {
  const response = await runtime.dispatchFetch("http://localhost/verify-tls");
  const result = await response.json();
  console.log(JSON.stringify({ check: "workerd_tls_verification", status: response.status, ...result }));
  if (!response.ok || result.upstreamStatus !== 401) process.exitCode = 1;
} finally {
  await runtime.dispose();
}
