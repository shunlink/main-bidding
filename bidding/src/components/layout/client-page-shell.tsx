"use client";

import type { ReactNode } from "react";

import { useShipperChrome } from "@/components/layout/shipper-chrome";
import { ShipperHero, ShipperTopBar } from "@/components/layout/shipper-top-bar";
import { FadeIn } from "@/components/motion/fade-in";
import { NO_HERO_HEADER_MIST } from "@/lib/hero-gradients";
import { cn } from "@/lib/utils";

/** Workspace below the feathered navy banner hero — floats smoothly into the blended mist edge. */
export const CLIENT_WORKSPACE_CANVAS_CLASS =
  "relative z-10 min-h-[calc(100dvh-17rem)] flex-1 px-4 pb-10 lg:px-8";

export function ClientPageShell({
  title,
  description,
  titleIcon,
  eyebrow,
  eyebrowIcon,
  heroChildren,
  heroAside,
  heroFooter,
  showHero = true,
  children,
  className,
  contentClassName,
  titleLineClamp,
}: {
  title: ReactNode;
  description?: ReactNode;
  titleIcon?: ReactNode;
  eyebrow?: string;
  eyebrowIcon?: ReactNode;
  heroChildren?: ReactNode;
  heroAside?: ReactNode;
  /** Renders inside the navy banner below the title row (e.g. profile tabs). */
  heroFooter?: ReactNode;
  /** Set `false` to omit the hero section and render a search-aligned top bar over a seamless non-linear gradient. */
  showHero?: boolean;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  titleLineClamp?: boolean;
}) {
  const chrome = useShipperChrome();

  return (
    <div className={cn("relative flex min-h-full w-full flex-col overflow-x-hidden bg-[#F4F7FB]", className)}>
      {showHero ? (
        <ShipperHero
          compact
          variant="shell"
          eyebrow={eyebrow}
          eyebrowIcon={eyebrowIcon}
          title={title}
          description={description}
          titleIcon={titleIcon}
          titleLineClamp={titleLineClamp}
          heroAside={heroAside}
          heroFooter={heroFooter}
        >
          {heroChildren}
        </ShipperHero>
      ) : (
        <>
          {/* Multi-stop non-linear radial + eased vertical gradient melting dark sidebar chrome into #F4F7FB with zero edge line */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-72 sm:h-80"
            style={{ background: NO_HERO_HEADER_MIST }}
          />
          <header className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-5 pb-3 lg:px-8 lg:pt-6">
            <ShipperTopBar
              user={chrome.user}
              actions={chrome.actions}
              leftSlot={heroChildren}
              tone="overlay"
              portal={chrome.portal ?? "client"}
            />
          </header>
        </>
      )}
      <div
        className={cn(
          CLIENT_WORKSPACE_CANVAS_CLASS,
          showHero ? "bg-[#F4F7FB]" : "bg-transparent",
          !showHero ? "min-h-0 pt-3 lg:pt-4" : heroFooter ? "pt-6 lg:pt-7" : "pt-2",
        )}
      >
        <FadeIn
          className={cn(
            "mx-auto w-full max-w-6xl space-y-5",
            showHero && !heroFooter && "-mt-6 lg:-mt-8",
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
