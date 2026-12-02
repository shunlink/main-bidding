"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

type AsyncSectionProps = {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Cross-fade between skeleton and loaded content (list sections, tables). */
export function AsyncSection({ loading, skeleton, children, className }: AsyncSectionProps) {
  return (
    <div className={className} aria-busy={loading}>
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {skeleton}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}