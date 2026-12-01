"use client";

import { MarketingLink as Link } from "./link";
import { BrandArtwork } from "./brand-artwork";
import { SvgImage } from "./svg-image";
import "./investor-perspective.css";

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 19 19 5M9 5h10v10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function Icon({
  kind,
}: {
  kind:
    | "building"
    | "truck"
    | "cube"
    | "layers"
    | "chip"
    | "growth"
    | "network"
    | "intelligence"
    | "connected";
}) {
  const paths = {
    building: (
      <>
        <path d="M5 27V8l11-3v22M16 27V12h11v15M9 12h3m-3 5h3m-3 5h3m8-5h3m-3 5h3" />
        <path d="M3 27h26" />
      </>
    ),
    truck: (
      <>
        <path d="M3 7h17v17H3zM20 12h5l4 5v7H20z" />
        <circle cx="9" cy="25" r="3" />
        <circle cx="24" cy="25" r="3" />
      </>
    ),
    cube: (
      <>
        <path d="m16 4 11 6v12l-11 6L5 22V10l11-6Z" />
        <path d="m5 10 11 6 11-6M16 16v12" />
      </>
    ),
    layers: (
      <>
        <path d="m16 4 11 6-11 6-11-6 11-6ZM5 16l11 6 11-6M5 22l11 6 11-6" />
      </>
    ),
    chip: (
      <>
        <rect x="8" y="8" width="16" height="16" rx="2" />
        <path d="M12 12h8v8h-8zM12 4v4m8-4v4m-8 16v4m8-4v4M4 12h4m-4 8h4m16-8h4m-4 8h4" />
      </>
    ),
    growth: (
      <>
        <path d="M6 26v-9m7 9V12m7 14V7m7 19V4M4 27h25" />
      </>
    ),
    network: (
      <>
        <circle cx="7" cy="16" r="3" />
        <circle cx="24" cy="7" r="3" />
        <circle cx="24" cy="25" r="3" />
        <path d="m10 15 11-7m-11 9 11 7" />
      </>
    ),
    intelligence: (
      <>
        <path d="M16 4c-6 0-9 4-9 9v6c0 5 3 9 9 9s9-4 9-9v-6c0-5-3-9-9-9Z" />
        <path d="M16 10v12m-5-6h10" />
      </>
    ),
    connected: (
      <>
        <path d="m16 4 11 6v12l-11 6L5 22V10l11-6Z" />
        <path d="m5 10 11 6 11-6M16 16v12" />
      </>
    ),
  };
  return (
    <svg
      className={`investor-icon investor-icon-${kind}`}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      {paths[kind]}
    </svg>
  );
}

function SectionLabel({
  number,
  children,
}: {
  number?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="investor-section-label">
      <span className="investor-yellow-dot" />
      {number && <span className="investor-section-number">{number}</span>}
      <span>{children}</span>
    </div>
  );
}
function EmptyImage() {
  return <div className="investor-empty-image" aria-hidden="true" />;
}

function InvestorDiagramHub() {
  return (
    <div
      className="investor-diagram-logo"
      aria-label="ShunLink connects instantly"
    >
      <BrandArtwork className="investor-diagram-brand" />
    </div>
  );
}

function ApproachCard({
  title,
  description,
  icon,
  imageSrc,
  imageAlt,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  imageSrc: string;
  imageAlt: string;
}) {
  return (
    <article className="investor-approach-card">
      <div className="investor-approach-image" >
        <img
          className="investor-approach-photo"
          src={imageSrc}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="investor-approach-body">
        <span className="investor-approach-icon">{icon}</span>
        <div className="investor-card-text">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
    </article>
  );
}
function LongerCard({
  title,
  description,
  icon,
  imageSrc,
  imageAlt,
  iconTone,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  imageSrc: string;
  imageAlt: string;
  iconTone: "marketplace" | "intelligence" | "connected";
}) {
  return (
    <article className="investor-longer-card">
      <div className="investor-longer-image">
        <img
          className="investor-longer-photo"
          src={imageSrc}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
        />
      </div>
      <span
        className={`investor-longer-icon investor-longer-icon-${iconTone}`}
      >
        {icon}
      </span>
      <div className="investor-longer-bottom">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </article>
  );
}

export function InvestorPerspective() {
  return (
    <div className="investor-page">
      <section className="investor-hero">
        <SvgImage
          className="investor-hero-background"
          src="/brand/investor-hero-bg.webp"
        />
        <div className="investor-hero-overlay" />
        <div className="investor-hero-content">
          <div className="investor-hero-left">
            <SectionLabel>OUR INVESTMENT PERSPECTIVE</SectionLabel>
            <h1>
              Building a connected
              <br />
              logistics business
              <br />
              with <span>practical steps.</span>
            </h1>
            <p className="investor-hero-description">
              ShunLink is building an AI-powered 4PL marketplace, starting with
              a strong transport operating foundation and progressively
              expanding the connected ecosystem.
            </p>
            <Link href="/enquire" className="investor-yellow-button" style={{marginTop:"36px"}}>
              <span style={{ color: '#000', display: 'inline-flex', alignItems: 'center' , gap: '17px' }}>
                Discuss the Business <ArrowUpRight /> 
              </span>
            </Link>
          </div>
          <div className="investor-hero-right">
            <span>CONNECTED.</span>
            <span>PURPOSEFUL.</span>
            <span>HUMAN.</span>
            <div />
            <span>THE SHUNLINK</span>
            <span>PERSPECTIVE</span>
          </div>
          <div className="investor-hero-bottom">
            <span>A MORE CONNECTED</span>
            <span>INDIA</span>
            <div />
          </div>
        </div>
      </section>
      <section className="investor-opportunity">
        <div className="investor-two-column">
          <div className="investor-opportunity-copy">
            <SectionLabel number="01">THE OPPORTUNITY</SectionLabel>
            <h2>
              A fragmented market
              <br />
              creates <span>room for connection.</span>
            </h2>
            <p>
              Transport buyers and capacity partners often navigate fragmented
              conversations, records and handovers across the movement of goods.
              We see an opportunity to connect these workflows and make
              responsibility clearer across the journey.
            </p>
          </div>
          <div className="investor-ecosystem">
            <div className="investor-diagram-top-row">
              <div className="investor-diagram-card investor-diagram-demand">
                <Icon kind="building" />
                <div>
                  <strong>Demand</strong>
                  <small>
                    Businesses
                    <br />
                    Shippers
                    <br />
                    Enterprises
                  </small>
                </div>
              </div>
              <span className="investor-diagram-arrow" aria-hidden="true">
                →
              </span>
              <InvestorDiagramHub />
              <span className="investor-diagram-arrow" aria-hidden="true">
                ←
              </span>
              <div className="investor-diagram-card investor-diagram-capacity">
                <Icon kind="truck" />
                <div>
                  <strong>Capacity</strong>
                  <small>
                    Transporters
                    <br />
                    Fleet Operators
                    <br />
                    Drivers
                  </small>
                </div>
              </div>
            </div>
            <span className="investor-diagram-down-arrow" aria-hidden="true">
              ↓
            </span>
            <div className="investor-diagram-card investor-diagram-execution">
              <Icon kind="cube" />
              <div>
                <strong>Execution</strong>
                <small>Movement. Visibility. Accountability.</small>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="investor-approach">
        <div className="investor-section-header">
          <div>
            <SectionLabel number="02">OUR APPROACH</SectionLabel>
            <h2>
              A phased approach
              <br />
              to <span>long-term value.</span>
            </h2>
          </div>
          <p>
            We are focused on building a strong foundation first, strengthening
            it with technology and expanding the ecosystem based on real
            customer needs and partner capabilities.
          </p>
        </div>
        <div className="investor-approach-grid">
          <ApproachCard
            title="Establish"
            description="Build the transport operating model around real customer and partner requirements."
            icon={<Icon kind="layers" />}
            imageSrc="/brand/investor-approach-establish.webp"
            imageAlt="ShunLink branded truck on a highway at sunset"
          />
          <ApproachCard
            title="Strengthen"
            description="Improve the technology and intelligence that make the operating model more efficient and accessible."
            icon={<Icon kind="chip" />}
            imageSrc="/brand/investor-approach-strengthen.webp"
            imageAlt="Operations dashboard with India network analytics"
          />
          <ApproachCard
            title="Expand"
            description="Assess adjacent services and capabilities as customer needs and partner ecosystems evolve."
            icon={<Icon kind="growth" />}
            imageSrc="/brand/investor-approach-expand.webp"
            imageAlt="Multi-modal logistics hub with trucks, containers and air freight"
          />
        </div>
      </section>
      <section className="investor-longer">
        <div className="investor-section-header">
          <div>
            <SectionLabel number="03">THE LONGER VIEW</SectionLabel>
            <h2>
              Building toward a<br />
              <span>4PL operating system.</span>
            </h2>
          </div>
          <p>
            Our longer-term direction is to connect demand, capacity, execution
            and supporting capabilities through intelligent technology and a
            unified ecosystem.
          </p>
        </div>
        <div className="investor-longer-flow">
          <LongerCard
            title="Marketplace"
            description="Bringing stakeholders together."
            icon={<Icon kind="network" />}
            imageSrc="/brand/investor-longer-marketplace.webp"
            imageAlt="Shipping port with containers and trucks at sunset"
            iconTone="marketplace"
          />
          <span className="investor-longer-arrow" aria-hidden="true">→</span>
          <LongerCard
            title="Intelligence"
            description="Data and AI for better decisions."
            icon={<Icon kind="intelligence" />}
            imageSrc="/brand/investor-longer-intelligence.webp"
            imageAlt="Control room with India logistics intelligence dashboards"
            iconTone="intelligence"
          />
          <span className="investor-longer-arrow" aria-hidden="true">→</span>
          <LongerCard
            title="Connected Operations"
            description="A more efficient, inclusive logistics ecosystem."
            icon={<Icon kind="connected" />}
            imageSrc="/brand/investor-longer-connected.webp"
            imageAlt="Truck on a highway at sunset"
            iconTone="connected"
          />
        </div>
      </section>
      <section className="investor-conversation" id="discussion">
        <div className="investor-conversation-inner">
          <div className="investor-conversation-title">
            <SectionLabel number="04">A DIRECT CONVERSATION</SectionLabel>
            <h2>
              Let’s talk about
              <br />
              what we’re building.
            </h2>
          </div>
          <div className="investor-conversation-content">
            <p style={{position:'relative', bottom:'7px'}}>
              Prospective investors can request a discussion with the ShunLink
              team covering the business model, development priorities and
              relevant supporting information.
            </p>
            <Link href="/enquire" className="investor-yellow-button" style={{position:'relative', bottom:'7px'}}>
              Discuss the Business <ArrowUpRight />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
