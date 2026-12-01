"use client";

import { motion } from "motion/react";

import { cn } from "@/lib/utils";

/** Aceternity UI "Text Generate Effect" — words fade in one after another. */
export function TextGenerateEffect({
  words,
  className,
  delay = 0,
}: {
  words: string;
  className?: string;
  delay?: number;
}) {
  return (
    <p className={cn(className)}>
      {words.split(" ").map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: "blur(6px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.4, delay: delay + idx * 0.04 }}
          className="inline-block"
        >
          {word}&nbsp;
        </motion.span>
      ))}
    </p>
  );
}
