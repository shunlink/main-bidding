"use client";

import { useId, type SVGProps } from "react";
import { publicBrand } from "./brand";

/** Display the supplied file unchanged, with its paper margins outside the
 * viewport and an alpha mask that does not rely on backdrop blending. */
export function BrandArtwork(
  props: SVGProps<SVGSVGElement>
) {
  const id = `sl-brand-${useId().replace(/:/g, "")}`;

  return (
    <svg
      className="sl-brand-artwork"
      viewBox={publicBrand.viewBox}
      width={publicBrand.width}
      height={publicBrand.height}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      overflow="hidden"
      {...props}
    >
      <defs>

        {/* =====================================================
            LOGO ALPHA FILTER
            Converts the original artwork into an alpha mask.
        ===================================================== */}
        <filter
          id={`${id}-alpha`}
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            type="matrix"
            values="
              0 0 0 0 1
              0 0 0 0 1
              0 0 0 0 1
              -.2126 -.7152 -.0722 0 1
            "
          />

          <feComponentTransfer>
            <feFuncA
              type="linear"
              slope="1.4"
              intercept="-.2"
            />
          </feComponentTransfer>
        </filter>

        {/* =====================================================
            SOURCE MASK
        ===================================================== */}
        <mask
          id={`${id}-mask`}
          x="0"
          y="0"
          width={publicBrand.sourceWidth}
          height={publicBrand.sourceHeight}
          maskUnits="userSpaceOnUse"
          style={{ maskType: "alpha" }}
        >
          <image
            className="sl-brand-source"
            href={publicBrand.src}
            width={publicBrand.sourceWidth}
            height={publicBrand.sourceHeight}
            preserveAspectRatio="xMidYMid meet"
            filter={`url(#${id}-alpha)`}
          />
        </mask>

        {/* =====================================================
            IMPORTANT:
            Crop the unwanted horizontal lines at the top
            and bottom of the supplied logo artwork.

            The center portion containing the actual
            ShunLink logo remains visible.
        ===================================================== */}
        <clipPath
          id={`${id}-logo-crop`}
          clipPathUnits="objectBoundingBox"
        >
          <rect
            x="0"
            y="0.18"
            width="1"
            height="0.64"
          />
        </clipPath>

      </defs>

      {/* =====================================================
          BRAND ARTWORK

          The crop removes the unwanted top/bottom lines.
      ===================================================== */}
      <g clipPath={`url(#${id}-logo-crop)`}>
        <rect
          width={publicBrand.sourceWidth}
          height={publicBrand.sourceHeight}
          fill="currentColor"
          mask={`url(#${id}-mask)`}
        />
      </g>

    </svg>
  );
}