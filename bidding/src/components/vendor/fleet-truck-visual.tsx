"use client";

import { ClientAssetImage } from "@/components/ui/client-asset-image";
import { clientAssets } from "@/lib/client-assets";
import { cn } from "@/lib/utils";

type FleetTruckVisualProps = {
  variant?: "thumb" | "hero";
  className?: string;
};

/** Studio box-truck asset for fleet list rows and banner (replaces low-res placeholder). */
export function FleetTruckVisual({ variant = "thumb", className }: FleetTruckVisualProps) {
  const src = variant === "thumb" ? clientAssets.fleetTruckThumb : clientAssets.fleetTruckHero;
  const dims = variant === "thumb" ? { width: 256, height: 144 } : { width: 640, height: 360 };

  return (
    <ClientAssetImage
      src={src}
      alt="Commercial box truck"
      decorative
      {...dims}
      className={cn(
        "pointer-events-none select-none",
        variant === "thumb"
          ? "h-full w-full object-contain object-center"
          : "h-full w-full object-contain object-[92%_center] sm:object-right",
        className,
      )}
    />
  );
}