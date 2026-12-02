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
}: {
  href?: string;
  persona?: Persona;
  className?: string;
  subtitle?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-2.5 no-underline",
        persona === "client" || persona === "vendor" ? "text-white" : "text-foreground",
        className,
      )}
    >
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-xl bg-[linear-gradient(135deg,var(--brand),var(--brand-2))] text-brand-foreground shadow-[0_6px_20px_-6px_var(--brand)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <TruckIcon className="size-[18px]" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-tight">ShunLink</span>
        <span
          className={cn(
            "block text-[9px] font-medium uppercase tracking-[0.2em]",
            persona === "client" || persona === "vendor" ? "text-[#94A3B8]" : "text-muted-foreground",
          )}
        >
          {subtitle ?? PERSONA_LABEL[persona]}
        </span>
      </span>
    </Link>
  );
}
