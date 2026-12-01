import { Arrow, Eyebrow } from "./chrome";
import { MarketingLink as Link } from "./link";
import { MissionEcosystemHub } from "./mission-ecosystem-hub";
import "./home-sections.css";
import "./about-us-ecosystem.css";

export function AboutUsEcosystem() {
  return (
    <section
      className="sl-about-ecosystem sl-motion-scene"
      id="ecosystem"
      aria-labelledby="about-ecosystem-heading"
    >
      <div className="sl-container sl-about-ecosystem-layout" data-reveal>
        <div className="sl-about-ecosystem-lead">
          <Eyebrow>THE SHUNLINK ECOSYSTEM</Eyebrow>
          <h2 id="about-ecosystem-heading">
            One Platform.
            <br />
            Many Stakeholders.
            <br />
            <em>One Connected Network.</em>
          </h2>
          <p>
            ShunLink brings together the people and capabilities required to keep commerce moving. By aligning demand, capacity, technology and enablement, we create a stronger, more efficient and inclusive logistics ecosystem.
          </p>
          <Link className="sl-button sl-button-black" href="/solutions/salt">
            See How It Works <Arrow />
          </Link>
        </div>
        <MissionEcosystemHub />
        <aside className="sl-about-ecosystem-aside" aria-label="Ecosystem themes">
          <p>
            <span>DIFFERENT ROLES.</span>
            <span>A SHARED DIRECTION.</span>
          </p>
          <span className="sl-about-ecosystem-aside-rule" aria-hidden="true" />
          <p>
            <span>KEEPING COMMERCE</span>
            <span>IN MOTION.</span>
          </p>
        </aside>
      </div>
    </section>
  );
}
