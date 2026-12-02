"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { durEntrance, easeStandard } from "@/components/motion/tokens";

export function FadeIn({
  children,
  delay = 0,
  y = 8,
  className,
  inView = false,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const target = { opacity: 1, y: 0 };
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      {...(inView
        ? { whileInView: target, viewport: { once: true, margin: "-60px" } }
        : { animate: target })}
      transition={{ duration: durEntrance, delay, ease: easeStandard }}
    >
      {children}
    </motion.div>
  );
}