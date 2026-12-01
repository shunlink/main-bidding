import { initCloudflareBindings } from "./cloudflare-env";

let ready: Promise<void> | null = null;

export function ensureBindings(): Promise<void> {
  if (!ready) {
    ready = initCloudflareBindings().then(() => undefined);
  }
  return ready;
}
