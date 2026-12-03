import Link from "next/link";

import type { Persona } from "@/components/layout/workspace-nav";
import { clientAssets } from "@/lib/client-assets";
import { cn } from "@/lib/utils";

export function BrandMark({
  href = "/",
  persona = "neutral",
  tone,
  className,
  subtitle,
  interactive = true,
}: {
  href?: string;
  persona?: Persona;
  tone?: "dark" | "light";
  className?: string;
  subtitle?: string;
  showRegistered?: boolean;
  /** When false, renders a static block (e.g. inside auth form card). */
  interactive?: boolean;
  /** Retained for backwards compatibility with callers. */
  markVariant?: "truck" | "building";
}) {
  const darkSurface = tone ? tone === "dark" : persona === "client" || persona === "vendor";
  const src = darkSurface ? clientAssets.logoDark : clientAssets.logoLight;
  const showPortalBadge = Boolean(
    subtitle && !/connects instantly|freight bidding/i.test(subtitle),
  );

  const body = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="ShunLink — Connects Instantly"
        width={816}
        height={199}
        className="block h-9 w-auto max-w-full shrink-0 object-contain object-left transition-opacity duration-200 group-hover:opacity-90 sm:h-10"
      />
      {showPortalBadge ? (
        <span
          className={cn(
            "inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]",
            darkSurface
              ? "border-white/15 bg-white/10 text-[#FACC15]"
              : "border-slate-200 bg-slate-100 text-slate-700",
          )}
        >
          {subtitle}
        </span>
      ) : null}
    </>
  );

  const rootClass = cn(
    "group flex min-w-0 flex-col items-start gap-2",
    darkSurface ? "text-white" : "text-foreground",
    className,
  );

  if (interactive) {
    return (
      <Link href={href} className={cn(rootClass, "no-underline")}>
        {body}
      </Link>
    );
  }

  return <div className={rootClass}>{body}</div>;
}