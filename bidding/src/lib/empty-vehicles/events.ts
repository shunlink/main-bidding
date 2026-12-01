import {
  LIVE_VEHICLES_CHANNEL,
  LIVE_VEHICLES_EVENTS,
} from "@/lib/empty-vehicles/constants";
import type { PublicEmptyVehicle } from "@/lib/empty-vehicles/types";
import { getPusherServer } from "@/lib/pusher/server";

export function publishNewEmptyVehicle(vehicle: PublicEmptyVehicle): void {
  const pusher = getPusherServer();
  if (!pusher) {
    console.warn(
      "[empty-vehicles] Pusher not configured; skipped new_vehicle event",
    );
    return;
  }

  void pusher
    .trigger(LIVE_VEHICLES_CHANNEL, LIVE_VEHICLES_EVENTS.NEW_VEHICLE, {
      ...vehicle,
      timestamp: new Date().toISOString(),
    })
    .catch((error: unknown) => {
      console.error("[empty-vehicles] Failed to publish new_vehicle", error);
    });
}
