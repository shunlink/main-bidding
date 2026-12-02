"use client";

import type { ReactNode } from "react";

import { ShipperHero } from "@/components/layout/shipper-top-bar";
import { FadeIn } from "@/components/motion/fade-in";
import { cn } from "@/lib/utils";

/** Workspace below the full-width navy banner hero — flush edge, no overlap. */
export const CLIENT_WORKSPACE_CANVAS_CLASS =
  "relative z-[1] min-h-[calc(100dvh-17rem)] flex-1 border-t border-slate-200/90 bg-[#F4F7FB] px-4 pb-10 pt-6 lg:px-8 lg:pt-8";

export function ClientPageShell({
  title,
  description,
  titleIcon,
  eyebrow,
  heroChildren,
  heroFooter,
  children,
  className,
  contentClassName,
  titleLineClamp,
}: {
  title: string;
  description?: string;
  titleIcon?: ReactNode;
  eyebrow?: string;
  heroChildren?: ReactNode;
  /** Renders inside the navy banner below the title row (e.g. profile tabs). */
  heroFooter?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  titleLineClamp?: boolean;
}) {
  return (
    <div className={cn("flex min-h-full w-full flex-col", className)}>
      <ShipperHero
        compact
        variant="shell"
        eyebrow={eyebrow}
        title={title}
        description={description}
        titleIcon={titleIcon}
        titleLineClamp={titleLineClamp}
        heroFooter={heroFooter}
      >
        {heroChildren}
      </ShipperHero>
      <div className={CLIENT_WORKSPACE_CANVAS_CLASS}>
        <FadeIn className={cn("mx-auto w-full max-w-6xl space-y-5", contentClassName)} y={8}>
          {children}
        </FadeIn>
      </div>
    </div>
  );
}