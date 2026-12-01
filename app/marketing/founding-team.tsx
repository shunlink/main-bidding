import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import { Arrow } from "./chrome";
import "./founding-team.css";

export function FoundingTeam() {
  return (
    <div className="founding-team-page founding-team-hold">
      <section className="founders-hero founding-team-hold-hero" aria-labelledby="founding-hold-title">
        <SvgImage className="founders-hero-background" src="/brand/founding-hero-bg.webp" alt="" />
        <div className="hero-overlay founding-team-hold-scrim" />
        <div className="hero-content founding-team-hold-content">
          <div className="hero-left">
            <div className="founding-eyebrow">
              <span className="yellow-dot" />
              COMING INTO VIEW
            </div>
            <h1 id="founding-hold-title">
              The people behind
              <br />
              the link are taking shape.
            </h1>
            <p>
              We are preparing founder profiles with care. Until then, explore our story,
              investor perspective and the community programmes we are building together.
            </p>
            <div className="founding-team-hold-actions">
              <Link className="sl-button sl-button-black" href="/company/about">
                About ShunLink <Arrow diagonal />
              </Link>
              <Link className="sl-button sl-button-outline founding-team-hold-outline" href="/careers">
                View careers
              </Link>
            </div>
          </div>
          <div className="founding-team-hold-silhouettes" aria-hidden="true">
            <div className="founding-team-hold-card">
              <span className="founding-team-hold-avatar" />
              <span className="founding-team-hold-label">Profile forthcoming</span>
            </div>
            <div className="founding-team-hold-card">
              <span className="founding-team-hold-avatar" />
              <span className="founding-team-hold-label">Profile forthcoming</span>
            </div>
            <div className="founding-team-hold-card">
              <span className="founding-team-hold-avatar" />
              <span className="founding-team-hold-label">Profile forthcoming</span>
            </div>
          </div>
        </div>
      </section>
      <section className="founding-team-hold-strip">
        <p>
          <strong>Still curious?</strong> Read the investor message or discover how ShunLink partners with communities.
        </p>
        <div className="founding-team-hold-strip-links">
          <Link href="/company/investor-message">Investor message</Link>
          <Link href="/company/sponsorship">Sponsorship</Link>
          <Link href="/company/media">Media &amp; insights</Link>
        </div>
      </section>
    </div>
  );
}
