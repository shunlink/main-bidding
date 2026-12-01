import Link from "next/link";

import { TruckIcon } from "@/components/icons/truck";
import type { Persona } from "@/components/layout/workspace-nav";
import { cn } from "@/lib/utils";

const PERSONA_LABEL: Record<Persona, string> = {
  client: "Shipper Console",
  vendor: "Carrier Desk",
  neutral: "Freight Bidding",
};

export function BrandMark({
  href = "/",
  persona = "neutral",
  className,
}: {
  href?: string;
  persona?: Persona;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-2.5 text-foreground no-underline", className)}
    >
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-xl bg-[linear-gradient(135deg,var(--brand),var(--brand-2))] text-brand-foreground shadow-[0_6px_20px_-6px_var(--brand)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <TruckIcon className="size-[18px]" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-tight">ShunLink</span>
        <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {PERSONA_LABEL[persona]}
        </span>
      </span>
    </Link>
  );
}
