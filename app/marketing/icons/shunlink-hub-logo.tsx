/** Center hub logo: stacked mark + wordmark + tagline (white on black circle). */
export function ShunlinkHubLogoCenter() {
  return <g className="sl-hub-logo-center" aria-hidden="true">
    <g transform="translate(-20 -42)">
      <rect width="40" height="40" rx="9" fill="#fff" />
      <path
        d="M27 14.5c-2.6-1.8-6-1.5-8.2.6-1.8 1.6-2.4 4.2-1.3 6.4.9 1.8 2.8 2.9 4.8 2.8 1.8-.1 3.4-1 4.3-2.5.8-1.3.9-2.9.1-4.2-.7-1.2-2-2-3.4-1.9-1.2.1-2.2.8-2.8 1.9-.6 1-.4 2.2.4 3 .8.8 2 1.1 3.1.7 1-.3 1.8-1.2 2-2.2.2-.9-.2-1.8-1-2.4"
        fill="#121615"
      />
      <path
        d="M13.5 28.5c.9 2.8 3.2 4.8 6 5.4 3.2.6 6.4-.6 8.3-3.1 1.6-2.1 2-5 .7-7.3-1.1-2-3.4-3.3-5.8-3.1-2 .2-3.8 1.3-4.8 3-.9 1.6-1 3.6-.1 5.2.8 1.5 2.5 2.4 4.3 2.2 1.7-.2 3.2-1.1 4-2.6.7-1.3.6-2.9-.3-4.1-.7-.9-1.9-1.4-3.1-1.2"
        fill="#121615"
      />
    </g>
    <text
      textAnchor="middle"
      y="6"
      fill="#fff"
      fontFamily="var(--font-geist-sans), Arial, Helvetica, sans-serif"
      fontSize="22"
      fontWeight="700"
      letterSpacing="-0.04em"
    >
      ShunLink
    </text>
    <text
      textAnchor="middle"
      y="24"
      fill="#ffffffb3"
      fontFamily="var(--font-geist-mono), monospace"
      fontSize="6.5"
      fontWeight="500"
      letterSpacing="0.22em"
    >
      — CONNECT INSTANTLY —
    </text>
  </g>;
}
