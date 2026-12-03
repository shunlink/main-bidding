import type { AuthPersona } from "@/components/auth/auth-persona";
import { clientAssets } from "@/lib/client-assets";
import { cn } from "@/lib/utils";

/** Full-bleed animated login/signup video background with static image poster fallback. */
export function AuthLoginBackground({
  persona,
  className,
}: {
  persona: AuthPersona;
  className?: string;
}) {
  const assets =
    persona === "client" ? clientAssets.loginBackgroundClient : clientAssets.loginBackgroundVendor;

  return (
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070b14]", className)}>
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster={assets.webp}
        aria-hidden
        className="h-dvh w-full object-cover object-center"
      >
        <source src={clientAssets.loginBackgroundVideo} type="video/webm" />
      </video>
    </div>
  );
}