import type { ReactNode } from "react";
import Image from "next/image";

import type { AuthPersona } from "@/components/auth/auth-persona";
import { BrandMark } from "@/components/layout/brand-mark";
import { clientAssets } from "@/lib/client-assets";
import { cn } from "@/lib/utils";

export function AuthFormPanel({
  persona,
  title,
  description,
  children,
  footer,
}: {
  persona: AuthPersona;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const isClient = persona === "client";
  const portalSubtitle = isClient ? "Shipper Console" : "Vendor Portal";

  return (
    <div className="w-full">
      <div className="rounded-[1.35rem] bg-gradient-to-br from-[#ff9f43] via-[#a78bfa] to-[#38bdf8] p-px shadow-[0_0_56px_-14px_rgba(167,139,250,0.55)]">
        <div className="relative overflow-hidden rounded-[1.3rem] border border-white/10 bg-[#0a1628]/92 backdrop-blur-2xl">
          <div className="relative z-[1] p-6 sm:p-8 sm:pb-10">
            <BrandMark
              persona={persona}
              subtitle={portalSubtitle}
              markVariant={isClient ? "building" : "truck"}
              showRegistered
              interactive={false}
              className="mb-5 border-b border-white/10 pb-5 text-white [&_.text-muted-foreground]:text-[#c4cad4] [&_span]:text-white"
            />
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[1.65rem]">{title}</h1>
            {description ? (
              <p className="mt-2 text-sm leading-relaxed text-white/70">{description}</p>
            ) : null}
            <div className="mt-7">{children}</div>
            {footer ? (
              <div
                className={cn(
                  "mt-6 text-center text-sm text-white/65 sm:text-left [&_a]:font-semibold [&_a]:text-[#f5c518]",
                  isClient ? "[&_a]:underline [&_a]:underline-offset-2" : "[&_a]:underline [&_a]:underline-offset-2",
                )}
              >
                {footer}
              </div>
            ) : null}
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 overflow-hidden opacity-90"
            aria-hidden
          >
            <Image
              src={clientAssets.sidebarGlowWave}
              alt=""
              width={800}
              height={120}
              className="h-full w-full object-cover object-bottom"
            />
          </div>
        </div>
      </div>
    </div>
  );
}