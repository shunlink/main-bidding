type HubIconProps = { className?: string };

export function HubBusinessIcon({ className }: HubIconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 21h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M5 21V9l7-4 7 4v12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9 21v-5h6v5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M9 12h2M13 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>;
}

export function HubTransporterIcon({ className }: HubIconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M2 15h12v4H2v-4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M14 16h3.5L20 19v0h-6v-3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M17.5 16V11H22l2 5h-6.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="6" cy="19" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="18" cy="19" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5 15V10h9v5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>;
}

export function HubDriverIcon({ className }: HubIconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 14a8 8 0 0 1 16 0" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6 14v2M18 14v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M9.5 9.5c.5-1 1.2-1.5 2.5-1.5s2 .5 2.5 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>;
}

export function HubTechnologyIcon({ className }: HubIconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="2.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 4.5V7M12 17v2.5M4.5 12H7M17 12h2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="m6.8 6.8 1.8 1.8M15.4 15.4l1.8 1.8M17.2 6.8l-1.8 1.8M8.6 15.4l-1.8 1.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12 2v1M12 21v1M2 12h1M21 12h1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity=".55" />
  </svg>;
}

export function HubFinanceIcon({ className }: HubIconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <ellipse cx="12" cy="17" rx="8" ry="3.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 17c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" strokeWidth="1.5" />
    <ellipse cx="12" cy="11.5" rx="8" ry="3.25" stroke="currentColor" strokeWidth="1.5" />
    <ellipse cx="12" cy="6" rx="8" ry="3.25" stroke="currentColor" strokeWidth="1.5" />
  </svg>;
}

export function HubGovernmentIcon({ className }: HubIconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3 4 7v2h16V7L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6 9v11M10 9v11M14 9v11M18 9v11" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5 20h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="12" cy="6" r="1" fill="currentColor" />
  </svg>;
}
