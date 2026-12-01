import Pusher from "pusher";

import { getPusherServerConfig } from "@/lib/env";
let cachedPusher: Pusher | null | undefined;

export function getPusherServer(): Pusher | null {
  if (cachedPusher !== undefined) {
    return cachedPusher;
  }

  const config = getPusherServerConfig();
  if (!config) {
    cachedPusher = null;
    return null;
  }

  cachedPusher = new Pusher({
    appId: config.appId,
    key: config.key,
    secret: config.secret,
    cluster: config.cluster,
    useTLS: true,
  });
  return cachedPusher;
}

/** @internal test helper */
export function resetPusherServerCacheForTests(): void {
  cachedPusher = undefined;
}
