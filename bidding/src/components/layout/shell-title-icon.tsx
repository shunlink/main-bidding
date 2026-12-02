import type { LucideIcon } from "lucide-react";

/** Monochrome line icon for navy shell hero headings (ShipperHero titleIcon slot). */
export function ShellTitleIcon({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon className="size-6 text-white" strokeWidth={1.75} aria-hidden />;
}