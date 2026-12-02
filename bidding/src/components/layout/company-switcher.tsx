import Link from "next/link";

import { cn } from "@/lib/utils";

export function CompanySwitcher({
  companies,
  companyId,
  basePath,
  appearance = "default",
}: {
  companies: { companyId: string }[];
  companyId?: string;
  basePath: string;
  /** `hero` = glass controls on navy shell hero. */
  appearance?: "default" | "hero";
}) {
  if (companies.length < 2) return null;
  const hero = appearance === "hero";
  return (
    <nav
      className={cn(
        "flex gap-1 p-1 text-xs",
        hero
          ? "rounded-full border border-white/[0.14] bg-white/[0.06] backdrop-blur-sm"
          : "rounded-lg border border-border bg-muted/60",
      )}
      aria-label="Company"
    >
      {companies.map((membership) => (
        <Link
          key={membership.companyId}
          href={`${basePath}?companyId=${membership.companyId}`}
          className={cn(
            "font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/40",
            hero ? "rounded-full px-2 py-0.5 text-[10px]" : "rounded-md px-2.5 py-1",
            hero
              ? membership.companyId === companyId
                ? "rounded-full bg-white/20 text-white shadow-sm"
                : "rounded-full text-white/75 hover:bg-white/10 hover:text-white"
              : membership.companyId === companyId
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
          )}
        >
          {membership.companyId.slice(0, 10)}
        </Link>
      ))}
    </nav>
  );
}
