"use client";

import { useId } from "react";
import { publicBrand } from "./brand";
import { BrandArtwork } from "./brand-artwork";

/** Code-native, layered truck artwork. Motion is owned by the public-site stylesheet. */
export function MovingTruck() {
  const id = `sl-hauler-${useId().replace(/:/g, "")}`;
  const paint = (name: string) => `url(#${id}-${name})`;

  return <svg className="sl-moving-truck" viewBox="0 0 1100 480" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-trailer`} x1="390" y1="102" x2="410" y2="347" gradientUnits="userSpaceOnUse"><stop stopColor="#FFE779" /><stop offset=".26" stopColor="#FFD33C" /><stop offset=".75" stopColor="#F4AE0B" /><stop offset="1" stopColor="#B56A06" /></linearGradient>
      <linearGradient id={`${id}-trailer-top`} x1="260" y1="82" x2="500" y2="135" gradientUnits="userSpaceOnUse"><stop stopColor="#FFF0A4" /><stop offset="1" stopColor="#FFC738" /></linearGradient>
      <linearGradient id={`${id}-trailer-end`} x1="731" y1="150" x2="795" y2="180" gradientUnits="userSpaceOnUse"><stop stopColor="#CD7E06" /><stop offset="1" stopColor="#6A390A" /></linearGradient>
      <linearGradient id={`${id}-cab`} x1="819" y1="161" x2="976" y2="374" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFFFF" /><stop offset=".4" stopColor="#F2F2EB" /><stop offset=".72" stopColor="#D6D7CF" /><stop offset="1" stopColor="#8B948E" /></linearGradient>
      <linearGradient id={`${id}-front`} x1="953" y1="204" x2="1036" y2="359" gradientUnits="userSpaceOnUse"><stop stopColor="#E6E7E0" /><stop offset=".45" stopColor="#B1BDB6" /><stop offset="1" stopColor="#6B7873" /></linearGradient>
      <linearGradient id={`${id}-glass`} x1="854" y1="196" x2="895" y2="270" gradientUnits="userSpaceOnUse"><stop stopColor="#577173" /><stop offset=".43" stopColor="#21363D" /><stop offset="1" stopColor="#09171E" /></linearGradient>
      <linearGradient id={`${id}-front-glass`} x1="962" y1="212" x2="993" y2="279" gradientUnits="userSpaceOnUse"><stop stopColor="#233C42" /><stop offset="1" stopColor="#071118" /></linearGradient>
      <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#FBFEF5" /><stop offset=".3" stopColor="#9DAAA8" /><stop offset=".48" stopColor="#4E5C5C" /><stop offset=".53" stopColor="#B7C3BD" /><stop offset="1" stopColor="#5B6865" /></linearGradient>
      <linearGradient id={`${id}-chassis`} x1="200" y1="308" x2="200" y2="372" gradientUnits="userSpaceOnUse"><stop stopColor="#454846" /><stop offset=".5" stopColor="#161D1D" /><stop offset="1" stopColor="#080D11" /></linearGradient>
      <radialGradient id={`${id}-rubber`}><stop offset=".56" stopColor="#171C1F" /><stop offset=".73" stopColor="#30373A" /><stop offset=".9" stopColor="#151A1D" /><stop offset="1" stopColor="#050B0F" /></radialGradient>
      <radialGradient id={`${id}-rim`} cx=".35" cy=".25"><stop stopColor="#F1F4EE" /><stop offset=".45" stopColor="#9DA8A5" /><stop offset=".76" stopColor="#53615F" /><stop offset="1" stopColor="#CBD2CB" /></radialGradient>
      <radialGradient id={`${id}-shadow`}><stop stopColor="#000" stopOpacity=".82" /><stop offset=".6" stopColor="#000" stopOpacity=".48" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      <linearGradient id={`${id}-headlight`} x1="977" y1="307" x2="1087" y2="302" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFBD2" stopOpacity=".5" /><stop offset="1" stopColor="#FFEDB3" stopOpacity="0" /></linearGradient>
      <clipPath id={`${id}-trailer-clip`}><path d="M79 111 733 144V337L79 302Z" /></clipPath>
    </defs>

    <ellipse cx="554" cy="426" rx="522" ry="35" fill={paint("shadow")} />
    <ellipse cx="903" cy="430" rx="150" ry="15" fill={paint("shadow")} />

    <g className="sl-truck-chassis">
      {/* Raised trailer roof and dark leading face establish three-quarter depth. */}
      <path d="m79 111 65-30 650 35-61 28Z" fill={paint("trailer-top")} />
      <path d="m733 144 61-28v192l-61 29Z" fill={paint("trailer-end")} />
      <path d="M79 111 733 144V337L79 302Z" fill={paint("trailer")} />
      <path d="m79 111 654 33m-654-30 654 33M89 118v177" stroke="#FFF3AB" strokeWidth="2" opacity=".75" />

      <g clipPath={`url(#${id}-trailer-clip)`}>
        {Array.from({ length: 45 }, (_, i) => <g key={i} opacity={i % 3 === 0 ? ".4" : ".25"}>
          <path d={`M${93 + i * 14.4} 109v236`} stroke="#805209" strokeWidth="2.6" />
          <path d={`M${96 + i * 14.4} 109v236`} stroke="#FFF2A0" strokeWidth="1.5" />
        </g>)}
        <path d="m79 126 654 33M79 281l654 35" stroke="#FFF0A0" opacity=".5" />
        <path d="m70 148 300-110h270L81 243Z" fill="#FFED9C" opacity=".12" />
      </g>
      {/* The shared alpha artwork preserves the supplied lettering and lets
          the yellow paint show through without backdrop blending. */}
      <g transform="matrix(1 .05 0 1 0 0)">
        <BrandArtwork className="sl-truck-brand" x="99" y="112" width="614" height={614 * publicBrand.height / publicBrand.width} style={{ color: "#151515" }} />
      </g>

      {/* Extruded rails, reflectors, running gear and under-run protection. */}
      <path d="m75 299 660 35v15L75 314Z" fill={paint("chrome")} />
      <path d="m75 309 661 35v10L75 320Z" fill="#182020" />
      <path d="m735 334 60-29v12l-60 31Z" fill="#73817A" />
      <path d="m83 111-8 200m663-167v196m30-210v189" stroke="#9E6D1B" strokeWidth="4" />
      {[111, 222, 334, 446, 558, 670].map((x, i) => <g key={x} transform={`translate(${x} ${308 + i * 6})`}><rect width="31" height="5" rx="1" fill="#F7EDD0" /><rect x="31" width="22" height="5" rx="1" fill="#B34724" /></g>)}
      <path d="m121 322 596 32v26l-596-32Z" fill={paint("chassis")} />
      <path d="m369 341 7 41 269 14 7-39" stroke="#555E58" strokeWidth="8" />
      <path d="m372 365 278 15" stroke="#A3ABA0" strokeWidth="6" />
      <path d="m392 353 1 33m226-22 1 34" stroke="#232F2F" strokeWidth="7" />
      <path d="m88 322 2 40 32 2-1-40M337 337l2 46 20 1-2-46" fill="#101719" />
      <path d="m701 342 141 7 40 38-197-9Z" fill="#252E2E" />
      <path d="m749 308 36 3 7 50-37-3Z" fill="#262E2D" />
      <path d="M787 314c-17 0-24-27-10-35m10 47c-35-3-41-44-16-60" stroke="#141E21" strokeWidth="5" />

      {/* Aerodynamic cab: warm roof, sculpted side, windshield, front grille. */}
      <path d="m796 184 7-44 79-7 42 13 30 45-53-9Z" fill="#F0EDE0" />
      <path d="m803 141 79-8 42 13-72 3Z" fill="#FFFCEF" />
      <path d="m882 134 42 12 30 45-27-7Z" fill="#ABB4AC" />
      <path d="M795 176c24-6 79-8 111 1l49 34 18 85-5 78-170-8-18-20 4-134Z" fill={paint("cab")} />
      <path d="m955 211 38 12 31 61 7 76-63 14 5-78Z" fill={paint("front")} />
      <path d="m793 179 93-3 31 8-9 4-110 1Z" fill="#FFFFF5" opacity=".8" />
      <path d="m951 208 43 14 31 62-17-3-39-63Z" fill="#C2CBC2" />
      <path d="M805 199c24-5 55-4 76-2l34 15 11 54-122-7Z" fill="#18272A" />
      <path d="m812 204 63-1 32 13 8 40-104-6Z" fill={paint("glass")} />
      <path d="m818 205 10 1-12 44-5-1Zm45-2 12 1-14 49-18-1Z" fill="#D3E8DB" opacity=".12" />
      <path d="m888 207 7 48" stroke="#A9B9AE" strokeWidth="3" />
      <path d="m962 223 22 7 21 47-33-8Z" fill={paint("front-glass")} />
      <path d="m962 223 22 7 4 8-24-6Z" fill="#A4B8AB" opacity=".22" />
      <path d="m982 267 20 5" stroke="#071215" strokeWidth="2" />
      <path d="m914 259-5 13-103-6m-3 9v65l9 9 81 4 20-68" stroke="#87958E" strokeWidth="1.5" />
      <path d="m812 279 45 2" stroke="#FFFFFF" strokeWidth="2" opacity=".85" />
      <path d="m864 277 22 2v5l-22-2Z" fill="#596862" />
      <path d="m812 299 50 3" stroke="#B7C3B7" strokeWidth="2" />
      <BrandArtwork className="sl-truck-cab-brand" x="807" y="304" width="95" height={95 * publicBrand.height / publicBrand.width} transform="rotate(3 807 304)" style={{ color: "#151515" }} />
      <path d="m803 334 103 7" stroke="#F5BA29" strokeWidth="4" />
      <path d="m803 345 85 5v9l-85-4Z" fill="#242F2C" />
      <path d="m809 348 62 4" stroke="#9CA89D" strokeWidth="2" strokeDasharray="4 3" />
      <path d="m958 287 50 8 9 41-51 2Z" fill="#111E22" />
      <path d="m965 295 35 6m-34 3 36 6m-36 3 38 5m-37 4 37 4" stroke="#52645F" strokeWidth="3" />
      <path d="m946 285 15 3-2 53-14-1Z" fill="#E4E5D7" />
      <path d="m973 342 46-6 8 20-56 12Z" fill={paint("chrome")} />
      <path d="m991 345 22-4 3 6-24 5Z" fill="#FFE378" />
      <path d="m977 315 37 2 84-24v64l-78-21-41-7Z" fill={paint("headlight")} opacity=".8" />
      <path d="m1009 302 11 1 2 15-10-1Z" fill="#FFFEDE" />
      <path d="m1009 302 11 1 1 3-11-1Z" fill="#FFF" />
      <path d="m966 348 5 13" stroke="#F4EAC5" strokeWidth="3" />
      <path d="m923 228 17-2 4 32-13 1" stroke="#151F21" strokeWidth="4" strokeLinejoin="round" />
      <rect x="934" y="222" width="14" height="28" rx="5" fill="#1F2C2D" transform="rotate(-8 934 222)" />
      <path d="m938 226 5-1 2 18-5 1Z" fill="#73867E" />
      <path d="m985 239 10 2 7 15" stroke="#192627" strokeWidth="3" />
      <path d="m904 179 17 6" stroke="#FFD563" strokeWidth="4" strokeLinecap="round" />
      <path d="m788 187 2 18" stroke="#FFD563" strokeWidth="4" strokeLinecap="round" />

      {/* Open wheel arches leave the animated running gear visually independent. */}
      <path d="M692 369c2-64 94-66 99 7l-13 1c-4-49-69-50-73-7Z" fill="#131D20" />
      <path d="M897 380c-1-65 91-73 101-10l-14 4c-10-44-69-40-73 8Z" fill="#1B292B" />
      <path d="M902 366c16-43 74-45 90-6" stroke="#D8DFD4" strokeWidth="5" />
      <path d="M142 355c0-50 62-55 65-1m1 6c0-53 62-57 66-2m1 4c1-49 63-53 68 4" stroke="#20282A" strokeWidth="13" />
      <path d="m803 361 70 5-5 22-66-4Z" fill={paint("chrome")} />
      <path d="m814 367 47 3m-47 6 45 2" stroke="#475550" strokeWidth="2" />
    </g>

    {[[174, 368, 33], [241, 372, 33], [309, 376, 33], [744, 383, 40], [949, 389, 41]].map(([x, y, radius]) => <g key={x} transform={`translate(${x} ${y})`}>
      <circle r={radius + 1} fill="#071015" />
      <circle r={radius} fill={paint("rubber")} />
      <circle r={radius - 4} stroke="#54605B" strokeWidth=".8" opacity=".5" />
      <circle r={radius * .57} fill="#080F13" stroke="#81918A" strokeWidth="1.8" />
      <g className="sl-truck-wheel" style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}>
        <circle r={radius * .48} fill={paint("rim")} />
        {[0, 60, 120, 180, 240, 300].map(angle => <g key={angle} transform={`rotate(${angle})`}><ellipse cx="0" cy={-radius * .3} rx={radius * .078} ry={radius * .12} fill="#172426" /><circle cx="0" cy={-radius * .15} r="1.3" fill="#F4F6DF" /></g>)}
        <circle r={radius * .16} fill="#B4C0B5" stroke="#344541" strokeWidth="2" />
        <path d={`M${-radius * .07} 0h${radius * .14}`} stroke="#EAEFDF" strokeWidth="2" />
      </g>
      <path d={`M${-radius * .68} ${-radius * .48}a${radius * .84} ${radius * .84} 0 0 1 ${radius * 1.27} ${-radius * .1}`} stroke="#A8A88C" strokeWidth="1.2" opacity=".2" />
    </g>)}
  </svg>;
}
