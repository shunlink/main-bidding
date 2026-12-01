import { Arrow, Eyebrow } from "./chrome";
import { MarketingLink as Link } from "./link";
import "./about-us-explore.css";

const exploreLinks = [
  {
    title: "Investor Message",
    body: "Hear from our investors on the future of logistics and ShunLink's role in it.",
    href: "/company/investor-message",
    icon: "handshake",
  },
  {
    title: "Media & Insights",
    body: "Explore our thinking on logistics, technology and the future of supply chains.",
    href: "/company/media",
    icon: "cube",
  },
  {
    title: "Careers",
    body: "Join our team and be part of the future of logistics.",
    href: "/careers",
    icon: "briefcase",
  },
  {
    title: "Sponsorship",
    body: "Partner with ShunLink on initiatives that strengthen communities and the road-freight ecosystem.",
    href: "/company/sponsorship",
    icon: "sponsorship",
  },
] as const;

function ExploreIcon({ kind }: { kind: (typeof exploreLinks)[number]["icon"] }) {
  if (kind === "cube") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 4 4 8.5v7L12 20l8-4.5v-7L12 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12 4v16M4 8.5 12 13l8-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "handshake") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 12h3l2.5 3 3-4 2.5 3H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 9V7a2 2 0 0 1 2-2h2M17 9V7a2 2 0 0 0-2-2h-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "sponsorship") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3 4 7v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V7l-8-4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M9 12.5 11 14.5l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 4h10v16H7V4Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 8h4M10 12h4M10 16h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function AboutUsExplore() {
  return (
    <section className="sl-about-explore sl-motion-scene" id="keep-exploring" aria-labelledby="about-explore-heading">
      <div className="sl-container" data-reveal>
        <Eyebrow>KEEP EXPLORING</Eyebrow>
        <h2 id="about-explore-heading" className="sl-visually-hidden">Keep exploring ShunLink</h2>
        <div className="sl-about-explore-grid">
          {exploreLinks.map(item => (
            <Link href={item.href} key={item.title} className="sl-about-explore-card">
              <span className="sl-about-explore-icon"><ExploreIcon kind={item.icon} /></span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <Arrow diagonal />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
