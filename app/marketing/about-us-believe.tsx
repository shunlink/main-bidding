import { Eyebrow } from "./chrome";
import { MissionAccessibleIcon, MissionTransparentIcon } from "./icons/mission-pillar-icons";
import "./about-us-believe.css";

const beliefs = [
  {
    title: "Accessible",
    body: "Technology that can reach the grassroots of the trucking ecosystem.",
    icon: "accessible",
  },
  {
    title: "Transparent",
    body: "Better visibility and accountability across every stakeholder.",
    icon: "transparent",
  },
  {
    title: "Inclusive",
    body: "Bringing traditionally unorganized participants into the digital ecosystem.",
    icon: "inclusive",
  },
  {
    title: "Growth-oriented",
    body: "Creating opportunities for businesses, fleets and people to grow together.",
    icon: "growth",
  },
] as const;

function BelieveIcon({ kind }: { kind: (typeof beliefs)[number]["icon"] }) {
  if (kind === "accessible" || kind === "inclusive") {
    return <MissionAccessibleIcon />;
  }
  if (kind === "transparent") {
    return <MissionTransparentIcon />;
  }
  return (
    <svg className="sl-believe-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 18V14M8 18V10M12 18V6M16 18V12M20 18V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function AboutUsBelieve() {
  return (
    <section className="sl-about-believe sl-motion-scene" id="what-we-believe" aria-labelledby="about-believe-heading">
      <div className="sl-container" data-reveal>
        <div className="sl-about-believe-intro">
          <div className="sl-about-believe-intro-copy">
            <Eyebrow>WHAT WE BELIEVE</Eyebrow>
            <h2 id="about-believe-heading">
              Technology Should
              <br />
              <em>Create Opportunity.</em>
            </h2>
          </div>
          <p className="sl-about-believe-intro-note">
            We believe the next generation of logistics should be more inclusive, transparent and accessible — creating real opportunities for businesses, fleets and people.
          </p>
        </div>
        <ul className="sl-about-believe-grid">
          {beliefs.map(item => (
            <li key={item.title}>
              <BelieveIcon kind={item.icon} />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
