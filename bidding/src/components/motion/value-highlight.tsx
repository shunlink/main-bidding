"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type ValueHighlightProps = {
  value: string;
  className?: string;
  children?: React.ReactNode;
};

/** Brief background flash when a displayed price/amount string changes (no counting). */
export function ValueHighlight({ value, className, children }: ValueHighlightProps) {
  const prev = useRef(value);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setFlash(true);
      const id = window.setTimeout(() => setFlash(false), 700);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [value]);

  return (
    <span
      className={cn(
        "rounded-md px-1 transition-colors duration-500",
        flash && "bg-[#FACC15]/25",
        className,
      )}
    >
      {children ?? value}
    </span>
  );
}