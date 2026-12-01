"use client";

import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Aceternity UI "Moving Border" — a light that travels around the button edge. */
export function MovingBorderLink({
  href,
  children,
  className,
  duration = 3200,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  duration?: number;
}) {
  return (
    <Link
      href={href}
      className="relative inline-flex h-12 overflow-hidden rounded-xl p-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="absolute inset-0">
        <MovingBorder duration={duration} rx="12" ry="12">
          <div className="size-20 bg-[radial-gradient(var(--brand)_40%,transparent_60%)] opacity-90" />
        </MovingBorder>
      </div>
      <span
        className={cn(
          "relative inline-flex h-full items-center gap-2 rounded-[11px] border border-border bg-background/90 px-6 text-sm font-semibold text-foreground backdrop-blur-xl",
          className,
        )}
      >
        {children}
      </span>
    </Link>
  );
}

function MovingBorder({
  children,
  duration,
  rx,
  ry,
}: {
  children: ReactNode;
  duration: number;
  rx: string;
  ry: string;
}) {
  const pathRef = useRef<SVGRectElement>(null);
  const progress = useMotionValue(0);

  useAnimationFrame((time) => {
    const length = pathRef.current?.getTotalLength();
    if (length) {
      const pxPerMs = length / duration;
      progress.set((time * pxPerMs) % length);
    }
  });

  const x = useTransform(progress, (val) => pathRef.current?.getPointAtLength(val).x ?? 0);
  const y = useTransform(progress, (val) => pathRef.current?.getPointAtLength(val).y ?? 0);
  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;

  return (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="absolute h-full w-full"
        width="100%"
        height="100%"
        aria-hidden
      >
        <rect fill="none" width="100%" height="100%" rx={rx} ry={ry} ref={pathRef} />
      </svg>
      <motion.div style={{ position: "absolute", top: 0, left: 0, display: "inline-block", transform }}>
        {children}
      </motion.div>
    </>
  );
}
