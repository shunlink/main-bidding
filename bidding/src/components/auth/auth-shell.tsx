import type { ReactNode } from "react";

import { ExternalLink } from "lucide-react";

import { AuthFormPanel } from "@/components/auth/auth-form-panel";
import { AuthLoginBackground } from "@/components/auth/auth-login-background";
import type { AuthPersona } from "@/components/auth/auth-persona";
import { PersonaSwitch } from "@/components/auth/persona-switch";
import { BrandMark } from "@/components/layout/brand-mark";
import { FadeIn } from "@/components/motion/fade-in";
import { AUTH_OVERLAY_NONLINEAR } from "@/lib/hero-gradients";
import { MAIN_SITE_HREF } from "@/lib/main-site";
import { cn } from "@/lib/utils";

/** Split-screen auth — hero left, gradient glass form right (login mocks). */
export function AuthShell({
  persona,
  showPersonaSwitch = false,
  personaSwitchFlow = "login",
  layout = "login",
  title,
  description,
  children,
  footer,
}: {
  persona: AuthPersona;
  showPersonaSwitch?: boolean;
  personaSwitchFlow?: "login" | "register";
  layout?: "login" | "register";
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const isClient = persona === "client";

  return (
    <div
      className={cn(
        "relative min-h-dvh overflow-x-hidden text-white lg:h-dvh lg:overflow-hidden",
        isClient ? "persona-client" : "persona-vendor",
      )}
    >
      <AuthLoginBackground persona={persona} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{ background: AUTH_OVERLAY_NONLINEAR }}
      />

      <div className="relative z-[1] flex min-h-dvh flex-col lg:h-full lg:min-h-0">
        <header className="flex shrink-0 items-start justify-between gap-6 px-6 py-5 sm:px-10">
          <div className="flex flex-col gap-4">
            <BrandMark
              persona={persona}
              subtitle="Connects instantly"
              className="lg:hidden"
            />
            {showPersonaSwitch ? (
              <div className="lg:mt-20">
                <PersonaSwitch persona={persona} tone="onPhoto" flow={personaSwitchFlow} />
              </div>
            ) : null}
          </div>
          <a
            href={MAIN_SITE_HREF}
            className="inline-flex shrink-0 items-center gap-1.5 pt-1 text-xs font-medium text-white/70 transition-colors hover:text-white lg:hidden"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            ShunLink Website
          </a>
        </header>

        <main
          className={cn(
            "mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 px-4 pb-6 pt-2 sm:px-6 lg:min-h-0 lg:gap-14 lg:overflow-hidden lg:px-10 lg:pb-8",
            layout === "register"
              ? "gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(360px,520px)] lg:items-stretch"
              : "gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,460px)] lg:items-stretch",
          )}
        >
          <div className="hidden lg:block" aria-hidden />

          <div className="order-1 flex w-full min-w-0 flex-col lg:order-2 lg:min-h-0 lg:max-h-full lg:justify-self-end lg:overflow-y-auto lg:overscroll-contain">
            <FadeIn>
              <AuthFormPanel persona={persona} title={title} description={description} footer={footer}>
                {children}
              </AuthFormPanel>
            </FadeIn>
          </div>
        </main>
      </div>
    </div>
  );
}