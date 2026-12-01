import type { SVGProps } from "react";

type SvgImageProps = SVGProps<SVGSVGElement> & {
  src: string;
  alt?: string;
  /** cover = fill and crop; contain = show full image within the frame */
  fit?: "cover" | "contain";
};

const fitToRatio = {
  cover: "xMidYMid slice",
  contain: "xMidYMid meet",
} as const;

export function SvgImage({
  src,
  alt = "",
  fit = "cover",
  viewBox = "0 0 16 9",
  ...props
}: SvgImageProps) {
  const ratio = fitToRatio[fit];

  return (
    <svg
      {...props}
      viewBox={viewBox}
      preserveAspectRatio={ratio}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : "true"}
    >
      <image
        href={src}
        width="16"
        height="9"
        preserveAspectRatio={ratio}
      />
    </svg>
  );
}
