export async function register() {
  if (process.env.NEXT_RUNTIME === "edge") return;
  const { initCloudflareBindings } = await import("./db/cloudflare-env");
  await initCloudflareBindings();
}
