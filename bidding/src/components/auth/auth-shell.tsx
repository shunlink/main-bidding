import type { ReactNode } from "react";

import { ExternalLink } from "lucide-react";

import { ClientAuthArt, VendorAuthArt } from "@/components/auth/auth-art";
import type { AuthPersona } from "@/components/auth/auth-persona";
import { PersonaSwitch } from "@/components/auth/persona-switch";
import { BrandMark } from "@/components/layout/brand-mark";
import { FadeIn } from "@/components/motion/fade-in";
import { MAIN_SITE_HREF } from "@/lib/main-site";
import { clientAssets } from "@/lib/client-assets";

/** Split-screen auth layout; the whole page re-themes per persona. */
export function AuthShell({
  persona,
  switchPath: _switchPath,
  title,
  description,
  children,
  footer,
}: {
  persona: AuthPersona;
  /** When set, shows shipper/carrier switch (`/client` ↔ `/vendor`). */
  switchPath?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (persona === "client") {
    return (
      <div className="persona-client relative min-h-dvh overflow-hidden text-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- basePath static login art */}
        <img
          src={clientAssets.bannerTruck}
          alt=""
          className="fixed inset-0 h-dvh w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06101f]/62 via-[#06101f]/28 to-[#06101f]/72" />
        <div className="relative flex min-h-dvh flex-col">
          <div className="flex items-center justify-between px-6 py-5 sm:px-10">
            <BrandMark persona="client" />
            <a href={MAIN_SITE_HREF} className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white">
              <ExternalLink className="size-3.5" /> ShunLink website
            </a>
          </div>
          <div className="grid flex-1 items-center gap-8 px-6 pb-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,420px)] lg:px-12">
            <div className="flex flex-col justify-center gap-6">
              {_switchPath ? <PersonaSwitch persona={persona} tone="onPhoto" /> : null}
              <ClientAuthArt />
            </div>
            <FadeIn>
              <div className="rounded-[28px] border border-[#f5c518]/45 bg-[#0c1b3d]/88 p-6 text-white shadow-[0_0_0_1px_rgba(139,92,246,0.28),0_0_70px_-18px_rgba(245,197,24,0.75)] backdrop-blur-xl sm:p-8">
                <div className="mb-5 flex items-center gap-3">
                  <BrandMark persona="client" subtitle="Shipper Console" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
                {description ? (
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{description}</p>
                ) : null}
                <div className="mt-6">{children}</div>
                {footer ? (
                  <div className="mt-6 text-sm text-white/65 [&_a]:font-semibold [&_a]:text-[#f5c518] [&_a]:no-underline">
                    {footer}
                  </div>
                ) : null}
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="persona-vendor relative min-h-dvh overflow-hidden text-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- basePath static login art */}
      <img
        src={clientAssets.bannerTruck}
        alt=""
        className="fixed inset-0 h-dvh w-full object-cover object-[72%_center]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#06101f]/70 via-[#06101f]/35 to-[#06101f]/75" />
      <div className="relative flex min-h-dvh flex-col">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <BrandMark
            persona="vendor"
            subtitle="CONNECTS INSTANTLY"
            className="text-white [&_span]:text-white [&_.text-muted-foreground]:text-[#94A3B8]"
          />
          <a
            href={MAIN_SITE_HREF}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white"
          >
            <ExternalLink className="size-3.5" /> ShunLink website
          </a>
        </div>
        <div className="grid flex-1 items-center gap-8 px-6 pb-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,420px)] lg:px-12">
          <div className="flex flex-col justify-center gap-6">
            {_switchPath ? <PersonaSwitch persona={persona} tone="onPhoto" /> : null}
            <VendorAuthArt />
          </div>
          <FadeIn>
            <div className="rounded-[28px] border border-[#f5c518]/45 bg-[#0c1b3d]/88 p-6 text-white shadow-[0_0_0_1px_rgba(139,92,246,0.28),0_0_70px_-18px_rgba(245,197,24,0.75)] backdrop-blur-xl sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <BrandMark persona="vendor" subtitle="Vendor Portal" className="text-white [&_span]:text-white" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
              {description ? (
                <p className="mt-2 text-sm leading-relaxed text-white/65">{description}</p>
              ) : null}
              <div className="mt-6">{children}</div>
              {footer ? (
                <div className="mt-6 text-sm text-white/65 [&_a]:font-semibold [&_a]:text-[#f5c518] [&_a]:underline [&_a]:underline-offset-2">
                  {footer}
                </div>
              ) : null}
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
