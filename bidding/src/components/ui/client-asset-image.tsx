import Image, { type ImageProps } from "next/image";

import { cn } from "@/lib/utils";

type ClientAssetImageProps = Omit<ImageProps, "alt" | "src"> & {
  src: string;
  /** When true, image is decorative (empty alt, aria-hidden). */
  decorative?: boolean;
  alt: string;
};

/**
 * Static branded assets under `/client/*` (basePath-aware). Uses next/image with unoptimized webp.
 */
export function ClientAssetImage({
  src,
  alt,
  decorative = false,
  className,
  unoptimized = true,
  ...props
}: ClientAssetImageProps) {
  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      aria-hidden={decorative ? true : undefined}
      unoptimized={unoptimized}
      className={cn(className)}
      {...props}
    />
  );
}