"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { staggerDelay, transitionListItem } from "@/components/motion/tokens";
import { cn } from "@/lib/utils";

type StaggerListProps = {
  as?: "ul" | "tbody" | "motion.tbody";
  children: ReactNode;
  className?: string;
  /** Re-run stagger when this key changes (e.g. tab or page). */
  listKey?: string | number;
};

type StaggerRowProps = {
  as?: "li" | "tr";
  children: ReactNode;
  index: number;
  className?: string;
};

export function StaggerList({
  as = "ul",
  children,
  className,
  listKey = "default",
}: StaggerListProps) {
  const reduceMotion = useReducedMotion();
  const Component = as === "tbody" ? motion.tbody : motion.ul;

  if (reduceMotion) {
    const Static = as === "tbody" ? "tbody" : "ul";
    return <Static className={className}>{children}</Static>;
  }

  return (
    <Component key={listKey} className={className}>
      {children}
    </Component>
  );
}

export function StaggerRow({ as = "li", children, index, className }: StaggerRowProps) {
  const reduceMotion = useReducedMotion();
  const Component = as === "tr" ? motion.tr : motion.li;

  if (reduceMotion) {
    const Static = as === "tr" ? "tr" : "li";
    return <Static className={className}>{children}</Static>;
  }

  return (
    <Component
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...transitionListItem, delay: staggerDelay(index) }}
      className={cn(className)}
    >
      {children}
    </Component>
  );
}