import "./cinematic.css";
import "./about-us-hero.css";

const ACCENT = "#F5D33C";

const pillars = [
  { label: "AI-Powered", icon: "ai" },
  { label: "4PL Marketplace", icon: "marketplace" },
  { label: "Connected Ecosystem", icon: "ecosystem" },
] as const;

function PillarIcon({ kind }: { kind: (typeof pillars)[number]["icon"] }) {
  if (kind === "ai") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 9h2v2H9V9Zm4 0h2v2h-2V9ZM9 13h2v2H9v-2Zm4 0h2v2h-2v-2Z" fill="currentColor" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1l2.1-2.1M17 7l2.1-2.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "marketplace") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 8l8-4 8 4v8l-8 4-8-4V8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12 4v16M4 8l8 4 8-4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="8" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 18c0-2.2 1.8-4 4-4s4 1.8 4 4M12 18c0-2.2 1.8-4 4-4s4 1.8 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 6v3M10.5 7.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function AboutUsHero() {
  return (
    <section className="sl-about-hero" aria-labelledby="about-hero-title">
      <div className="sl-about-hero-stage">
        <svg
          className="sl-about-hero-bg"
          viewBox="0 0 1024 358"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <image
            href="/brand/about-us-hero-photo.webp"
            width="1024"
            height="358"
            preserveAspectRatio="xMidYMid slice"
          />
        </svg>
        <div className="sl-about-hero-scrim" aria-hidden="true" />
        <div className="sl-container sl-about-hero-shell">
          <div className="sl-about-hero-copy">
            <p className="sl-about-hero-eyebrow">
              <span className="sl-about-hero-eyebrow-dot" style={{ background: ACCENT }} aria-hidden="true" />
              ABOUT US
            </p>
            <h1 id="about-hero-title">
              Building the
              <br />
              Infrastructure
              <br />
              Behind a More <em>Connected</em>
              <br />
              <em>Logistics Ecosystem.</em>
            </h1>
            <p className="sl-about-hero-lead">
              ShunLink is India&apos;s first AI-powered 4PL marketplace, connecting businesses, fleet operators and drivers through intelligent technology, data and connected operations.
            </p>
            <ul className="sl-about-hero-pillars" aria-label="Platform highlights">
              {pillars.map(item => (
                <li key={item.label}>
                  <span className="sl-about-hero-pillar-icon" style={{ color: ACCENT }}>
                    <PillarIcon kind={item.icon} />
                  </span>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <aside className="sl-about-hero-aside" aria-label="ShunLink mission themes">
          <p className="sl-hero-text">
            <span>PEOPLE</span>
            <span>MOVEMENT</span>
            <span>PROGRESS</span>
          </p>
          <span className="sl-about-hero-aside-rule" style={{ background: ACCENT }} aria-hidden="true" />
          <p>
            <span>A MORE</span>
            <span>CONNECTED</span>
            <span>INDIA</span>
          </p>
        </aside>
      </div>
    </section>
  );
}
