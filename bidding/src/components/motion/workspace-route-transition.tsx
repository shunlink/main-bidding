"use client";

import { motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { durRoute, easeStandard } from "@/components/motion/tokens";

/** Soft enter when navigating between routes in a route group (client / vendor). */
export function WorkspaceRouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: durRoute, ease: easeStandard }}
      className="flex min-h-0 min-w-0 flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}