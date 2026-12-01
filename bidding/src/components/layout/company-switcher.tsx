import Link from "next/link";

import { cn } from "@/lib/utils";

export function CompanySwitcher({
  companies,
  companyId,
  basePath,
}: {
  companies: { companyId: string }[];
  companyId?: string;
  basePath: string;
}) {
  if (companies.length < 2) return null;
  return (
    <nav className="flex gap-1 rounded-lg border border-border bg-muted/60 p-1 text-xs" aria-label="Company">
      {companies.map((membership) => (
        <Link
          key={membership.companyId}
          href={`${basePath}?companyId=${membership.companyId}`}
          className={cn(
            "rounded-md px-2.5 py-1 font-medium transition-colors",
            membership.companyId === companyId ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {membership.companyId.slice(0, 10)}
        </Link>
      ))}
    </nav>
  );
}
