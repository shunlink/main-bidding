import { Building2 } from "lucide-react";
import Link from "next/link";

import { TruckIcon } from "@/components/icons/truck";
import type { Persona } from "@/components/layout/workspace-nav";
import { cn } from "@/lib/utils";

const PERSONA_LABEL: Record<Persona, string> = {
  client: "CONNECTS INSTANTLY",
  vendor: "Carrier Desk",
  neutral: "Freight Bidding",
};

export function BrandMark({
  href = "/",
  persona = "neutral",
  className,
  subtitle,
  showRegistered = false,
  interactive = true,
  markVariant,
}: {
  href?: string;
  persona?: Persona;
  className?: string;
  subtitle?: string;
  showRegistered?: boolean;
  /** When false, renders a static block (e.g. inside auth form card). */
  interactive?: boolean;
  /** Auth card uses a building mark for shippers and truck for carriers. */
  markVariant?: "truck" | "building";
}) {
  const useBuilding = markVariant === "building";
  const body = (
    <>
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-xl bg-[linear-gradient(135deg,var(--brand),var(--brand-2))] text-brand-foreground shadow-[0_6px_20px_-6px_var(--brand)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        {useBuilding ? (
          <Building2 className="size-[18px]" strokeWidth={2} aria-hidden />
        ) : (
          <TruckIcon className="size-[18px]" aria-hidden />
        )}
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-tight">
          ShunLink
          {showRegistered ? (
            <sup className="ml-0.5 text-[10px] font-semibold text-white/80">®</sup>
          ) : null}
        </span>
        <span
          className={cn(
            "block text-[9px] font-medium uppercase tracking-[0.2em]",
            persona === "client" || persona === "vendor" ? "text-[#94A3B8]" : "text-muted-foreground",
          )}
        >
          {subtitle ?? PERSONA_LABEL[persona]}
        </span>
      </span>
    </>
  );

  const rootClass = cn(
    "group flex items-center gap-2.5",
    persona === "client" || persona === "vendor" ? "text-white" : "text-foreground",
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