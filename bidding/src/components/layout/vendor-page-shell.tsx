"use client";

import type { ReactNode } from "react";

import { ShipperHero } from "@/components/layout/shipper-top-bar";
import { FadeIn } from "@/components/motion/fade-in";
import { cn } from "@/lib/utils";

export const VENDOR_WORKSPACE_CANVAS_CLASS =
  "relative z-[1] min-h-0 flex-1 grow bg-[#F4F7FB] px-4 pb-10 pt-6 lg:px-8 lg:pt-8";

export function VendorPageShell({
  title,
  description,
  eyebrow,
  titleIcon,
  heroChildren,
  children,
  className,
  contentClassName,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  titleIcon?: ReactNode;
  heroChildren?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <div className={cn("flex min-h-full w-full flex-1 flex-col", className)}>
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
      <div className={VENDOR_WORKSPACE_CANVAS_CLASS}>
        <FadeIn className={cn("mx-auto w-full max-w-6xl space-y-5", contentClassName)} y={8}>
          {children}
        </FadeIn>
      </div>
    </div>
  );
}