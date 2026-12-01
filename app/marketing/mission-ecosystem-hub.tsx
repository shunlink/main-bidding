import { BrandArtwork } from "./brand-artwork";

const CX = 280;
const CY = 280;

const CENTER_R = 108;
const NODE_R = 76;
const ORBIT_R = 188;

type NodeSpec = {
  title: string;
  detail: string;
  icon:
    | "business"
    | "truck"
    | "driver"
    | "tech"
    | "finance"
    | "government";
  accent: string;
};

const nodes: NodeSpec[] = [
  {
    title: "Technology",
    detail: "Intelligence",
    icon: "tech",
    accent: "#7C3AED",
  },
  {
    title: "Businesses",
    detail: "Demand",
    icon: "business",
    accent: "#151515",
  },
  {
    title: "Transporters",
    detail: "Capacity",
    icon: "truck",
    accent: "#F5A623",
  },
  {
    title: "Drivers (Saarthi)",
    detail: "Execution & Growth",
    icon: "driver",
    accent: "#151515",
  },
  {
    title: "Financial Partners",
    detail: "Enablement",
    icon: "finance",
    accent: "#D92323",
  },
  {
    title: "Government",
    detail: "Compliance",
    icon: "government",
    accent: "#151515",
  },
];

function HubNodeIcon({
  kind,
  color = "#151515",
}: {
  kind: NodeSpec["icon"];
  color?: string;
}) {
  /*
   * BUSINESS
   */
  if (kind === "business") {
    return (
      <g fill={color}>
        <rect x="-13" y="-7" width="26" height="22" rx="2" />

        <rect
          x="-7"
          y="-15"
          width="7"
          height="8"
          rx="1"
          fill={color}
        />

        <rect
          x="3"
          y="-18"
          width="7"
          height="11"
          rx="1"
          fill={color}
        />

        <rect
          x="-8"
          y="-3"
          width="4"
          height="7"
          fill="#fff"
        />

        <rect
          x="4"
          y="-3"
          width="4"
          height="7"
          fill="#fff"
        />

        <rect
          x="-2"
          y="4"
          width="5"
          height="11"
          fill="#fff"
        />
      </g>
    );
  }

  /*
   * TRUCK
   */
  if (kind === "truck") {
    return (
      <g fill={color}>
        <path d="M-22-10h25v22h-25z" />

        <path d="M3-5h12l10 10v7H3z" />

        <rect
          x="7"
          y="-1"
          width="8"
          height="6"
          fill="#fff"
        />

        <circle
          cx="-12"
          cy="14"
          r="5"
          fill={color}
        />

        <circle
          cx="14"
          cy="14"
          r="5"
          fill={color}
        />

        <circle
          cx="-12"
          cy="14"
          r="2"
          fill="#fff"
        />

        <circle
          cx="14"
          cy="14"
          r="2"
          fill="#fff"
        />
      </g>
    );
  }

  /*
   * DRIVER
   */
  if (kind === "driver") {
    return (
      <g fill={color}>
        {/* Head */}
        <circle
          cx="0"
          cy="-13"
          r="7"
        />

        {/* Body */}
        <path
          d="
            M-18 14
            C-18 2 -11 -4 0 -4
            C11 -4 18 2 18 14
            Z
          "
        />

        {/* Shirt */}
        <path
          d="M-7-4h14l-3 7h-8z"
          fill="#fff"
        />

        {/* Tie */}
        <path
          d="M-3 2h6l-2 10h-2z"
          fill={color}
        />
      </g>
    );
  }

  /*
   * TECHNOLOGY
   */
  if (kind === "tech") {
    return (
      <g fill={color}>
        <path
          d="
            M-6-23
            L6-23
            L8-16
            L13-13
            L20-16
            L27-6
            L22-1
            L23 5
            L30 10
            L24 21
            L16 19
            L11 23
            L10 30
            L-3 30
            L-5 23
            L-11 19
            L-18 22
            L-25 11
            L-20 5
            L-21-1
            L-28-6
            L-21-17
            L-14-14
            L-8-17
            Z
          "
          transform="scale(.65)"
        />

        <circle
          cx="0"
          cy="0"
          r="8"
          fill="#fff"
        />

        <circle
          cx="0"
          cy="0"
          r="4"
          fill={color}
        />
      </g>
    );
  }

  /*
   * FINANCE
   */
  if (kind === "finance") {
    return (
      <g fill={color}>
        <ellipse
          cx="0"
          cy="-11"
          rx="17"
          ry="6"
        />

        <rect
          x="-17"
          y="-11"
          width="34"
          height="7"
        />

        <ellipse
          cx="0"
          cy="-3"
          rx="17"
          ry="6"
        />

        <rect
          x="-17"
          y="-3"
          width="34"
          height="7"
        />

        <ellipse
          cx="0"
          cy="5"
          rx="17"
          ry="6"
        />

        <rect
          x="-17"
          y="5"
          width="34"
          height="7"
        />

        <ellipse
          cx="0"
          cy="12"
          rx="17"
          ry="6"
        />
      </g>
    );
  }

  /*
   * GOVERNMENT
   */
  return (
    <g fill={color}>
      {/* Roof */}
      <path d="M-27-13L0-28 27-13z" />

      {/* Top */}
      <rect
        x="-22"
        y="-11"
        width="44"
        height="4"
        rx="1"
      />

      {/* Columns */}
      <rect
        x="-18"
        y="-6"
        width="5"
        height="20"
      />

      <rect
        x="-7"
        y="-6"
        width="5"
        height="20"
      />

      <rect
        x="2"
        y="-6"
        width="5"
        height="20"
      />

      <rect
        x="13"
        y="-6"
        width="5"
        height="20"
      />

      {/* Base */}
      <rect
        x="-25"
        y="14"
        width="50"
        height="5"
        rx="1"
      />

      <rect
        x="-29"
        y="19"
        width="58"
        height="4"
        rx="1"
      />
    </g>
  );
}

export function MissionEcosystemHub() {
  return (
    <svg
      className="sl-ecosystem-diagram"
      viewBox="0 0 560 560"
      role="img"
      aria-label="ShunLink ecosystem connecting businesses, transporters, drivers, technology, financial partners and government"
    >
      <defs>
        {/* =====================================================
            NODE SHADOW
        ===================================================== */}
        <filter
          id="sl-node-shadow"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feDropShadow
            dx="0"
            dy="5"
            stdDeviation="7"
            floodColor="#5a4631"
            floodOpacity="0.10"
          />
        </filter>

        {/* =====================================================
            CENTER SHADOW
        ===================================================== */}
        <filter
          id="sl-center-shadow"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="9"
            floodColor="#000"
            floodOpacity="0.20"
          />
        </filter>

        {/* =====================================================
            CENTER LOGO CIRCULAR CLIP

            This keeps the JPEG completely inside
            the black center circle.
        ===================================================== */}
        <g
  clipPath="url(#sl-center-logo-clip)"
  color="#ffffff"
>
  <BrandArtwork
    x={CX - 82}
    y={CY - 48}
    width="164"
    height="96"
  />
</g>
      </defs>

      {/* =====================================================
          OUTER ORBIT
      ===================================================== */}
      <circle
        cx={CX}
        cy={CY}
        r="226"
        fill="none"
        stroke="#D5B77C"
        strokeWidth="2"
        strokeDasharray="2 5"
        opacity="1"
      />

      {/* =====================================================
          INNER CONNECTION CIRCLE
      ===================================================== */}
      <circle
        cx={CX}
        cy={CY}
        r="150"
        fill="none"
        stroke="#E5D8C7"
        strokeWidth="2"
        opacity="1"
      />

      {/* =====================================================
          CONNECTION LINES
      ===================================================== */}
      {nodes.map((node, index) => {
        const angle =
          (index * 60 - 90) *
          (Math.PI / 180);

        const x =
          CX +
          Math.cos(angle) *
            ORBIT_R;

        const y =
          CY +
          Math.sin(angle) *
            ORBIT_R;

        return (
          <line
            key={`line-${node.title}`}
            x1={CX}
            y1={CY}
            x2={x}
            y2={y}
            stroke="#E2D6C5"
            strokeWidth="1"
            opacity="0.65"
          />
        );
      })}

      {/* =====================================================
          BLACK CENTER CIRCLE
      ===================================================== */}
      <circle
        cx={CX}
        cy={CY}
        r={CENTER_R}
        fill="#071015"
        filter="url(#sl-center-shadow)"
      />

      {/* =====================================================
          NEW SHUNLINK JPEG LOGO

          The image is clipped to a circle so it can
          NEVER overflow the black center circle.
      ===================================================== */}
      <g
  clipPath="url(#sl-center-logo-clip)"
  color="#ffffff"
>
  <BrandArtwork
    x={CX - 82}
    y={CY - 48}
    width="164"
    height="96"
  />
</g>

      {/* =====================================================
          OUTER NODES
      ===================================================== */}
      {nodes.map((node, index) => {
        const angle =
          (index * 60 - 90) *
          (Math.PI / 180);

        const x =
          CX +
          Math.cos(angle) *
            ORBIT_R;

        const y =
          CY +
          Math.sin(angle) *
            ORBIT_R;

        const isTechnology =
          node.icon === "tech";

        const titleFontSize =
          node.title === "Financial Partners"
            ? 13
            : node.title === "Drivers (Saarthi)"
              ? 12.5
              : 14;

        return (
          <g
            key={node.title}
            transform={`translate(${x} ${y})`}
          >
            {/* =================================================
                NODE CIRCLE
            ================================================= */}
            <circle
              r={NODE_R}
              fill={
                isTechnology
                  ? "#F4EEFF"
                  : "#FCFCFC"
              }
              stroke="#E4DDD4"
              strokeWidth="1"
              filter="url(#sl-node-shadow)"
            />

            {/* =================================================
                ICON
            ================================================= */}
            <g transform="translate(0 -30)">
              <HubNodeIcon
                kind={node.icon}
                color={node.accent}
              />
            </g>

            {/* =================================================
                TITLE
            ================================================= */}
            {node.title === "Financial Partners" ? (
              <text
                textAnchor="middle"
                fill="#151515"
                fontFamily="var(--font-geist-sans), Arial, Helvetica, sans-serif"
                fontSize="12.5"
                fontWeight="650"
              >
                <tspan
                  x="0"
                  y="-1"
                >
                  Financial Partners
                </tspan>
              </text>
            ) : (
              <text
                textAnchor="middle"
                y="7"
                fill="#151515"
                fontFamily="var(--font-geist-sans), Arial, Helvetica, sans-serif"
                fontSize={titleFontSize}
                fontWeight="650"
              >
                {node.title}
              </text>
            )}

            {/* =================================================
                DETAIL
            ================================================= */}
            <text
              textAnchor="middle"
              y={
                node.title ===
                "Financial Partners"
                  ? 19
                  : 26
              }
              fill="#6F6A63"
              fontFamily="var(--font-geist-sans), Arial, Helvetica, sans-serif"
              fontSize="10.5"
              fontWeight="400"
            >
              {node.detail}
            </text>
          </g>
        );
      })}
    </svg>
  );
}