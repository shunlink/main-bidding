import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-md bg-slate-200/75 skeleton-shimmer motion-reduce:animate-none motion-reduce:bg-slate-200/75",
        className,
      )}
      aria-hidden
      {...props}
    />
  );
}