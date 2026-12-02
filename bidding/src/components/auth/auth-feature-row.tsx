import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function AuthFeatureRow({
  items,
  className,
}: {
  items: { Icon: LucideIcon; label: string }[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:gap-8 lg:gap-10", className)}>
      {items.map(({ Icon, label }) => (
        <li key={label} className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#f5c518]/45 bg-[#f5c518]/10 text-[#f5c518] shadow-[0_0_20px_-6px_rgba(245,197,24,0.4)]">
            <Icon className="size-5" aria-hidden />
          </span>
          <span className="max-w-[9rem] text-sm font-semibold leading-snug text-white">{label}</span>
        </li>
      ))}
    </ul>
  );
}