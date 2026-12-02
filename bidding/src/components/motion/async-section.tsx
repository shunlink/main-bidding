"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { transitionMicro, transitionUI } from "@/components/motion/tokens";

type AsyncSectionProps = {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Cross-fade between skeleton and loaded content (list sections, tables). */
export function AsyncSection({ loading, skeleton, children, className }: AsyncSectionProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div className={className} aria-busy={loading}>
        {loading ? skeleton : children}
      </div>
    );
  }

  return (
    <div className={className} aria-busy={loading}>
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transitionMicro}
          >
            {skeleton}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={transitionUI}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}