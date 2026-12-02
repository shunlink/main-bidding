import type { AuthPersona } from "@/components/auth/auth-persona";
import { clientAssets } from "@/lib/client-assets";
import { cn } from "@/lib/utils";

/** Full-bleed login art with AVIF/WebP srcSet for sharp rendering on retina. */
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
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 z-0", className)}>
      <picture>
        <source type="image/avif" srcSet={`${assets.avif} 1920w`} sizes="100vw" />
        <source
          type="image/webp"
          srcSet={`${assets.webp2560} 2560w, ${assets.webp1920} 1920w, ${assets.webp} 1920w`}
          sizes="100vw"
        />
        <img
          src={assets.webp}
          alt=""
          width={1920}
          height={1080}
          decoding="async"
          fetchPriority="high"
          className={cn(
            "h-dvh w-full object-cover",
            persona === "client" ? "object-[42%_50%]" : "object-[58%_48%]",
          )}
        />
      </picture>
    </div>
  );
}