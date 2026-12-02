import type { ReactNode } from "react";

import { ExternalLink } from "lucide-react";

import { AuthFormPanel } from "@/components/auth/auth-form-panel";
import { AuthHeroColumn } from "@/components/auth/auth-hero-column";
import { AuthLoginBackground } from "@/components/auth/auth-login-background";
import type { AuthPersona } from "@/components/auth/auth-persona";
import { PersonaSwitch } from "@/components/auth/persona-switch";
import { BrandMark } from "@/components/layout/brand-mark";
import { FadeIn } from "@/components/motion/fade-in";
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
        "relative h-dvh overflow-hidden text-white",
        isClient ? "persona-client" : "persona-vendor",
      )}
    >
      <AuthLoginBackground persona={persona} />
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-0",
          isClient
            ? "bg-gradient-to-r from-[#0a0e1a]/88 via-[#0c1220]/45 to-[#0a0e1a]/72"
            : "bg-gradient-to-r from-[#0a0e1a]/78 via-[#0a1128]/30 to-[#0a0e1a]/62",
        )}
      />

      <div className="relative z-[1] flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-start justify-between gap-6 px-6 py-5 sm:px-10">
          <div className="flex flex-col gap-4">
            <BrandMark
              persona={persona}
              subtitle="Connects instantly"
              className="text-white [&_.text-muted-foreground]:text-[#94A3B8] [&_span]:text-white"
            />
            {showPersonaSwitch ? (
              <PersonaSwitch persona={persona} tone="onPhoto" flow={personaSwitchFlow} />
            ) : null}
          </div>
          <a
            href={MAIN_SITE_HREF}
            className="inline-flex shrink-0 items-center gap-1.5 pt-1 text-xs font-medium text-white/70 transition-colors hover:text-white"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            ShunLink Website
          </a>
        </header>

        <main
          className={cn(
            "mx-auto grid min-h-0 w-full max-w-[1440px] flex-1 grid-cols-1 overflow-hidden px-6 pb-6 pt-2 lg:gap-14 lg:px-10 lg:pb-8",
            layout === "register"
              ? "gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(360px,520px)] lg:items-stretch"
              : "gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,460px)] lg:items-stretch",
          )}
        >
          <AuthHeroColumn
            persona={persona}
            className={cn(
              "order-2 hidden min-h-0 min-w-0 overflow-hidden lg:order-1 lg:flex lg:max-h-full",
              layout === "login" && "lg:justify-center",
            )}
          />

          <div className="order-1 flex min-h-0 w-full min-w-0 flex-col overflow-y-auto overscroll-contain lg:order-2 lg:justify-self-end lg:max-h-full">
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