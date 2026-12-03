"use client";

import type { ReactNode } from "react";

import { useShipperChrome } from "@/components/layout/shipper-chrome";
import { ShipperHero, ShipperTopBar } from "@/components/layout/shipper-top-bar";
import { FadeIn } from "@/components/motion/fade-in";
import { cn } from "@/lib/utils";

export const VENDOR_WORKSPACE_CANVAS_CLASS =
  "relative z-10 min-h-0 flex-1 grow px-4 pb-10 lg:px-8";

export function VendorPageShell({
  title,
  description,
  eyebrow,
  titleIcon,
  heroChildren,
  ambientBackdrop,
  showHero = true,
  children,
  className,
  contentClassName,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  titleIcon?: ReactNode;
  heroChildren?: ReactNode;
  /** Optional seamless background wash rendered behind the header and top workspace area. */
  ambientBackdrop?: ReactNode;
  /** Set `false` to omit the full banner hero and render a seamless light top bar (`heroChildren` on the left). */
  showHero?: boolean;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  const chrome = useShipperChrome();

  return (
    <div className={cn("relative flex min-h-full w-full flex-1 flex-col bg-[#F4F7FB]", className)}>
      {ambientBackdrop}
      {showHero ? (
        <ShipperHero
          compact
          variant="shell"
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleIcon={titleIcon}
        >
          {heroChildren}
        </ShipperHero>
      ) : (
        <header className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-5 pb-2 lg:px-8 lg:pt-6">
          <ShipperTopBar
            user={chrome.user}
            actions={chrome.actions}
            leftSlot={heroChildren}
            tone="light"
            portal={chrome.portal ?? "vendor"}
          />
        </header>
      )}
      <div
        className={cn(
          VENDOR_WORKSPACE_CANVAS_CLASS,
          showHero ? "bg-[#F4F7FB] pt-2" : "bg-transparent pt-2",
        )}
      >
        <FadeIn
          className={cn(
            "mx-auto w-full max-w-6xl space-y-5",
            showHero && "-mt-6 lg:-mt-8",
            contentClassName,
          )}
          y={8}
        >
          {children}
        </FadeIn>
      </div>
    </div>
  );
}
