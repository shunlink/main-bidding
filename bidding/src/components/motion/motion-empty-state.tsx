"use client";

import { useReducedMotion } from "motion/react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import { transitionEntrance } from "@/components/motion/tokens";
import { ClientEmptyPanel } from "@/components/ui/client-empty-panel";

export function MotionEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <ClientEmptyPanel icon={icon} title={title} description={description} action={action} />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionEntrance}
    >
      <ClientEmptyPanel icon={icon} title={title} description={description} action={action} />
    </motion.div>
  );
}