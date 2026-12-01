import type { SVGProps } from "react";

export function SaltGpsMapIndia(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="GPS route tracking map of Mumbai, India"
      {...props}
    >
      <defs>
        <linearGradient id="salt-gps-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef4fb" />
          <stop offset="100%" stopColor="#e4edf5" />
        </linearGradient>
        <filter id="salt-gps-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#0f172a" floodOpacity="0.12" />
        </filter>
      </defs>

      <rect width="800" height="450" fill="url(#salt-gps-sky)" />

      <path
        d="M0 120 C80 100 120 140 180 130 C240 120 280 90 340 110 C400 130 460 100 520 115 C580 130 640 105 800 125 L800 180 L0 180 Z"
        fill="#d7ebf7"
      />
      <path
        d="M620 280 C680 270 720 290 800 285 L800 340 L600 340 C610 320 615 300 620 280 Z"
        fill="#d7ebf7"
      />

      <ellipse cx="145" cy="300" rx="58" ry="42" fill="#dbe8d3" />
      <ellipse cx="520" cy="95" rx="46" ry="34" fill="#dbe8d3" />
      <ellipse cx="690" cy="210" rx="52" ry="38" fill="#dbe8d3" />

      <g stroke="#ffffff" strokeWidth="10" strokeLinecap="round" fill="none" opacity="0.95">
        <path d="M40 210 H760" />
        <path d="M210 40 V410" />
        <path d="M430 40 V410" />
        <path d="M620 40 V410" />
      </g>
      <g stroke="#cfd8e3" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M40 210 H760" />
        <path d="M210 40 V410" />
        <path d="M430 40 V410" />
        <path d="M620 40 V410" />
        <path d="M80 80 C180 120 260 160 340 190" />
        <path d="M500 70 C560 130 590 190 610 250" />
        <path d="M120 320 C220 290 320 300 420 320" />
      </g>

      <path
        d="M150 330 C230 280 310 250 390 220 C470 190 540 170 620 150"
        fill="none"
        stroke="#2563eb"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="612,142 636,150 618,164" fill="#2563eb" />
      <polygon points="158,322 142,338 170,338" fill="#2563eb" />

      <circle cx="390" cy="220" r="22" fill="#2563eb" filter="url(#salt-gps-shadow)" />
      <rect x="378" y="212" width="24" height="14" rx="3" fill="#ffffff" />
      <circle cx="383" cy="228" r="3" fill="#ffffff" />
      <circle cx="397" cy="228" r="3" fill="#ffffff" />

      <text x="360" y="205" fontFamily="Inter, Arial, sans-serif" fontSize="18" fontWeight="700" fill="#334155">
        Mumbai
      </text>
      <text x="118" y="285" fontFamily="Inter, Arial, sans-serif" fontSize="11" fill="#64748b">
        Andheri
      </text>
      <text x="248" y="175" fontFamily="Inter, Arial, sans-serif" fontSize="11" fill="#64748b">
        Bandra
      </text>
      <text x="455" y="125" fontFamily="Inter, Arial, sans-serif" fontSize="11" fill="#64748b">
        Powai
      </text>
      <text x="585" y="118" fontFamily="Inter, Arial, sans-serif" fontSize="11" fill="#64748b">
        Thane
      </text>
      <text x="655" y="245" fontFamily="Inter, Arial, sans-serif" fontSize="11" fill="#64748b">
        Navi Mumbai
      </text>
      <text x="300" y="355" fontFamily="Inter, Arial, sans-serif" fontSize="11" fill="#64748b">
        Colaba
      </text>

      <g filter="url(#salt-gps-shadow)">
        <rect x="24" y="20" width="250" height="42" rx="8" fill="#ffffff" />
        <path d="M38 41 H52" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
        <polygon points="52,41 46,37 46,45" fill="#2563eb" />
        <text x="62" y="36" fontFamily="Inter, Arial, sans-serif" fontSize="11" fontWeight="700" fill="#0f172a">
          Eastern Express Hwy
        </text>
        <text x="62" y="50" fontFamily="Inter, Arial, sans-serif" fontSize="10" fill="#64748b">
          Mumbai, MH
        </text>
      </g>

      <rect x="748" y="20" width="28" height="28" rx="6" fill="#ffffff" filter="url(#salt-gps-shadow)" />
      <path
        d="M756 28 H768 M756 34 H768 M756 40 H768"
        stroke="#475569"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <g filter="url(#salt-gps-shadow)">
        <rect x="24" y="360" width="360" height="66" rx="10" fill="#ffffff" />
        <text x="44" y="386" fontFamily="Inter, Arial, sans-serif" fontSize="10" fill="#64748b">
          Speed
        </text>
        <text x="44" y="406" fontFamily="Inter, Arial, sans-serif" fontSize="16" fontWeight="700" fill="#0f172a">
          58 km/h
        </text>
        <text x="44" y="418" fontFamily="Inter, Arial, sans-serif" fontSize="9" fill="#94a3b8">
          Limit 60
        </text>
        <text x="150" y="386" fontFamily="Inter, Arial, sans-serif" fontSize="10" fill="#64748b">
          Fuel Range
        </text>
        <text x="150" y="406" fontFamily="Inter, Arial, sans-serif" fontSize="16" fontWeight="700" fill="#0f172a">
          126 km
        </text>
        <text x="270" y="386" fontFamily="Inter, Arial, sans-serif" fontSize="10" fill="#64748b">
          ETA
        </text>
        <text x="270" y="406" fontFamily="Inter, Arial, sans-serif" fontSize="16" fontWeight="700" fill="#0f172a">
          22 min
        </text>
      </g>

      <g filter="url(#salt-gps-shadow)">
        <rect x="748" y="360" width="28" height="56" rx="6" fill="#ffffff" />
        <text x="760" y="384" fontFamily="Inter, Arial, sans-serif" fontSize="16" fill="#475569">
          +
        </text>
        <path d="M752 392 H772" stroke="#e2e8f0" strokeWidth="1" />
        <text x="762" y="406" fontFamily="Inter, Arial, sans-serif" fontSize="16" fill="#475569">
          −
        </text>
      </g>
      <circle cx="762" cy="332" r="14" fill="#ffffff" filter="url(#salt-gps-shadow)" />
      <circle cx="762" cy="332" r="5" fill="none" stroke="#475569" strokeWidth="1.5" />
      <circle cx="762" cy="332" r="1.5" fill="#475569" />
    </svg>
  );
}
