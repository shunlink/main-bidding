"use client";

import { Package, Truck, Warehouse } from "lucide-react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useRef } from "react";

import { cn } from "@/lib/utils";

const VENDOR_HERO_ROUTE = "M8 60 Q 120 8, 312 40";

/** Truck moves along the dashed hero route (SVG path sampling). */
function VendorHeroRouteTruck() {
  const pathRef = useRef<SVGPathElement>(null);
  const distance = useMotionValue(0);

  useAnimationFrame((time) => {
    const path = pathRef.current;
    if (!path) return;
    const length = path.getTotalLength();
    if (length <= 0) return;
    const durationMs = 5500;
    distance.set(((time % durationMs) / durationMs) * length);
  });

  const left = useTransform(distance, (d) => {
    const x = pathRef.current?.getPointAtLength(d).x ?? 0;
    return `${(x / 320) * 100}%`;
  });
  const top = useTransform(distance, (d) => {
    const y = pathRef.current?.getPointAtLength(d).y ?? 0;
    return `${(y / 80) * 100}%`;
  });
  const truckRotate = useTransform(distance, (d) => {
    const path = pathRef.current;
    if (!path) return 0;
    const length = path.getTotalLength();
    const pt = path.getPointAtLength(d);
    const ahead = path.getPointAtLength(Math.min(d + 2.5, length));
    return (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;
  });

  return (
    <div className="absolute bottom-[6%] right-[3%] hidden aspect-[4/1] w-[min(54%,360px)] md:block">
      <svg viewBox="0 0 320 80" className="h-full w-full text-brand/50" fill="none" aria-hidden>
        <path
          ref={pathRef}
          d={VENDOR_HERO_ROUTE}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="7 9"
          strokeLinecap="round"
        />
      </svg>
      <motion.div
        className="absolute grid size-9 place-items-center rounded-full bg-brand text-brand-foreground shadow-[0_8px_22px_-6px_#f5d33c]"
        style={{
          left,
          top,
          translateX: "-50%",
          translateY: "-50%",
          rotate: truckRotate,
        }}
      >
        <Truck className="size-4" />
      </motion.div>
    </div>
  );
}

/** Decorative motion graphics for client shipper hero sections. */
export function ClientPortalHeroDecor({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,color-mix(in_oklab,var(--brand)_18%,transparent),transparent_55%)]" />
      <div className="absolute inset-0 bg-dots opacity-[0.35]" />

      {/* Animated lane */}
      <div className="absolute right-[8%] top-[22%] hidden w-[min(42%,280px)] md:block">
        <div className="relative h-10">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 border-t-2 border-dashed border-brand/35" />
          <span className="absolute left-0 top-1/2 size-2 -translate-y-1/2 rounded-full bg-brand ring-4 ring-brand/15" />
          <span className="absolute right-0 top-1/2 size-2 -translate-y-1/2 rounded-full border-2 border-brand bg-card" />
          <motion.span
            className="absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-brand text-brand-foreground shadow-[0_6px_18px_-4px_var(--brand)]"
            animate={{ left: ["2%", "calc(98% - 32px)"] }}
            transition={{ duration: 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          >
            <Truck className="size-4" />
          </motion.span>
        </div>
      </div>

      {[
        { Icon: Package, top: "18%", left: "62%", delay: 0 },
        { Icon: Warehouse, top: "58%", left: "72%", delay: 0.4 },
        { Icon: Package, top: "70%", left: "55%", delay: 0.8 },
      ].map(({ Icon, top, left, delay }, i) => (
        <motion.div
          key={i}
          className="absolute grid size-11 place-items-center rounded-2xl border border-brand/20 bg-brand/10 text-brand shadow-sm"
          style={{ top, left }}
          animate={{ y: [0, -8, 0], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 5 + i, repeat: Infinity, delay, ease: "easeInOut" }}
        >
          <Icon className="size-5" />
        </motion.div>
      ))}

      <motion.div
        className="absolute -right-8 top-1/2 size-64 -translate-y-1/2 rounded-full bg-brand/10 blur-3xl"
        animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

/** Decorative motion graphics for vendor carrier hero sections. */
export function VendorPortalHeroDecor({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklab,var(--brand)_16%,transparent),transparent_60%)]" />
      <div className="absolute inset-0 bg-dots opacity-30" />

      {/* Highway lanes */}
      {[22, 38, 54].map((right, lane) => (
        <div
          key={lane}
          className="road-lines absolute inset-y-0 hidden w-0.5 animate-road opacity-25 md:block"
          style={{ right: `${right}%`, animationDuration: `${1.1 + lane * 0.15}s` }}
        />
      ))}

      {/* Radar pulse */}
      <div className="absolute right-[12%] top-[28%] hidden size-32 md:block">
        {[0, 1, 2].map((ring) => (
          <motion.span
            key={ring}
            className="absolute inset-0 rounded-full border border-brand/30"
            initial={{ scale: 0.35, opacity: 0.6 }}
            animate={{ scale: 1.35, opacity: 0 }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              delay: ring * 0.9,
              ease: "easeOut",
            }}
          />
        ))}
        <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" />
      </div>

      <VendorHeroRouteTruck />
    </div>
  );
}
