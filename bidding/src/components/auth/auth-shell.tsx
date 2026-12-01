import type { ReactNode } from "react";

import { ClientAuthArt, VendorAuthArt } from "@/components/auth/auth-art";
import type { AuthPersona } from "@/components/auth/auth-persona";
import { PersonaSwitch } from "@/components/auth/persona-switch";
import { BrandMark } from "@/components/layout/brand-mark";
import { FadeIn } from "@/components/motion/fade-in";
import { MAIN_SITE_HREF } from "@/lib/main-site";
import { cn } from "@/lib/utils";

/** Split-screen auth layout; the whole page re-themes per persona. */
export function AuthShell({
  persona,
  switchPath,
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  persona: AuthPersona;
  /** App-relative path the persona switch links to (e.g. `/login`). Omit to hide the switch. */
  switchPath?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div
      className={cn(
        persona === "vendor" ? "persona-vendor" : "persona-client",
        "grid min-h-dvh bg-background text-foreground lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]",
      )}
    >
      <aside className="sticky top-0 hidden h-dvh lg:block">
        {persona === "vendor" ? <VendorAuthArt /> : <ClientAuthArt />}
      </aside>

      <main className="relative flex min-h-dvh flex-col px-6 py-6 sm:px-10">
        <div aria-hidden className="bg-dots mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-64 opacity-60" />
        <div className="relative flex items-center justify-between">
          <BrandMark persona={persona} />
          <a href={MAIN_SITE_HREF} className="text-xs font-medium text-muted-foreground transition hover:text-foreground">
            ← ShunLink website
          </a>
        </div>

        <div className="relative mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">
          <FadeIn key={persona}>
            {switchPath ? (
              <div className="mb-8">
                <PersonaSwitch persona={persona} basePath={switchPath} />
              </div>
            ) : null}
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{eyebrow}</p>
            ) : null}
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
            {description ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            ) : null}
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-8 text-sm text-muted-foreground">{footer}</div> : null}
          </FadeIn>
        </div>

        <p className="relative text-center text-[11px] text-muted-foreground/70">
          Protected by verified KYC onboarding · © ShunLink
        </p>
      </main>
    </div>
  );
}
