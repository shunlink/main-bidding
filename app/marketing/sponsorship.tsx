import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import "./sponsorship.css";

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

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="sponsor-section-label">
      <span className="sponsor-yellow-dot" />
      <span>{children}</span>
    </div>
  );
}

function PurposeIcon({ kind }: { kind: "learn" | "build" | "grow" | "impact" }) {
  const icons = {
    learn: (
      <>
        <path d="M8 8h16v18H8z" />
        <path d="M8 12H5a2 2 0 0 0-2 2v10h5V12Z" />
        <path d="M24 12h-3v18h5V14a2 2 0 0 0-2-2Z" />
      </>
    ),
    build: (
      <>
        <circle cx="16" cy="16" r="5" />
        <path d="M16 11V8M16 24v-3M21 16h3M8 16H5M19.5 12.5l2-2M10.5 21.5l-2 2M19.5 19.5l2 2M10.5 10.5l-2-2" />
      </>
    ),
    grow: (
      <>
        <path d="M6 26V14m7 12V10m7 16V6m7 20V4" />
        <path d="M4 27h25" />
      </>
    ),
    impact: (
      <>
        <circle cx="12" cy="11" r="4" />
        <circle cx="22" cy="13" r="3" />
        <circle cx="20" cy="24" r="3" />
        <path d="M15 14c2 2 2 5 2 8M9 15c-2 2-2 5-2 8" />
      </>
    ),
  };
  return (
    <svg
      className={`sponsor-purpose-icon sponsor-purpose-icon-${kind}`}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      {icons[kind]}
    </svg>
  );
}

function CardIcon({ kind }: { kind: "book" | "people" | "bulb" | "leaf" }) {
  const icons = {
    book: (
  <svg xmlns="http://w3.org" width="35" height="35" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 7h12a2 2 0 0 1 2 2v16H10a2 2 0 0 0-2 2V7Z" />
    <path d="M10 7v18" />
  </svg>
),
    people: (
      <>
        <circle cx="12" cy="11" r="3.5" />
        <circle cx="22" cy="12" r="3" />
        <path d="M5 26c0-5 3-8 7-8s7 3 7 8M17 26c0-4 2.5-7 5-7s5 3 5 7" />
      </>
    ),
    bulb: (
      <>
        <path d="M16 5c-5 0-8 3.5-8 8 0 3 1.5 5.5 4 7v3h8v-3c2.5-1.5 4-4 4-7 0-4.5-3-8-8-8Z" />
        <path d="M12 26h8M14 29h4" />
      </>
    ),
    leaf: (
      <>
        <path d="M26 6C18 6 12 12 10 22c6-1 12-7 16-16Z" />
        <path d="M10 22c4-2 8-2 12 0" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {icons[kind]}
    </svg>
  );
}

function PartnerIcon({
  kind,
}: {
  kind: "corporate" | "foundation" | "education" | "industry" | "development";
}) {
  const icons = {
    corporate: (
      <>
        <path d="M6 28V10l10-3v21M16 28V14h12v14M10 14h3m-3 5h3m-3 5h3m10-5h3m-3 5h3" />
        <path d="M4 28h24" />
      </>
    ),
    foundation: (
      <>
        <path d="M16 8c-4 0-7 3-7 7v3h14v-3c0-4-3-7-7-7Z" />
        <path d="M9 18v8M23 18v8M12 26h8" />
        <path d="M14 12c1-2 2-3 2-3s1 1 2 3" />
      </>
    ),
    education: (
      <>
        <path d="M4 14 16 8l12 6-12 6-12-6Z" />
        <path d="M8 16v7c2 1 4 2 8 2s6-1 8-2v-7" />
        <path d="M24 14v8" />
      </>
    ),
    industry: (
      <>
        <circle cx="11" cy="12" r="3" />
        <circle cx="21" cy="12" r="3" />
        <path d="M5 26c0-4 2.5-7 6-7s6 3 6 7M17 26c0-4 2.5-7 6-7s6 3 6 7" />
      </>
    ),
    development: (
      <>
        <circle cx="8" cy="16" r="3" />
        <circle cx="24" cy="8" r="3" />
        <circle cx="24" cy="24" r="3" />
        <path d="m11 15 10-6m-10 9 10 6" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {icons[kind]}
    </svg>
  );
}

function EnableCard({
  title,
  description,
  imageSrc,
  imageAlt,
  icon,
  iconTone,
}: {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  icon: React.ReactNode;
  iconTone: "yellow" | "blue" | "green" | "forest";
}) {
  return (
    <article className="sponsor-enable-card">
      <div className="sponsor-enable-image">
        <img src={imageSrc} alt={imageAlt} loading="lazy" decoding="async" />
        <span className={`sponsor-enable-icon sponsor-enable-icon-${iconTone}`}>
          {icon}
        </span>
      </div>
      <div className="sponsor-enable-text">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </article>
  );
}

function EnvelopeIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="6" y="12" width="36" height="24" rx="2" />
      <path d="M6 14 24 28 42 14" />
    </svg>
  );
}

const purposeSteps = [
  {
    kind: "learn" as const,
    title: "Learn",
    description: "Share knowledge and insights",
  },
  {
    kind: "build" as const,
    title: "Build",
    description: "Develop capabilities and opportunities",
  },
  {
    kind: "grow" as const,
    title: "Grow",
    description: "Enable businesses and communities",
  },
  {
    kind: "impact" as const,
    title: "Impact",
    description: "Create a stronger, more inclusive ecosystem",
  },
];

const partners = [
  {
    kind: "corporate" as const,
    label: "Corporates & CSR Partners",
  },
  { kind: "foundation" as const, label: "Foundations" },
  { kind: "education" as const, label: "Educational Institutions" },
  { kind: "industry" as const, label: "Industry Bodies" },
  { kind: "development" as const, label: "Development Organizations" },
];

export function Sponsorship() {
  return (
    <div className="sponsor-page">
      <section className="sponsor-hero">
        <SvgImage
          className="sponsor-hero-background"
          src="/brand/sponsorship-hero-bg.webp"
        />
        <div className="sponsor-hero-overlay" />
        <div className="sponsor-hero-content">
          <div className="sponsor-hero-left">
            <SectionLabel>COMMUNITY · SPONSORSHIPS</SectionLabel>
            <h1>
              Backing ideas that create <span>opportunity.</span>
            </h1>
            <p className="sponsor-hero-description">
              ShunLink brings organizations, communities and industry
              stakeholders together to support learning, capability building and
              sustainable growth across the logistics ecosystem.
            </p>
            <Link href="/enquire" className="sponsor-yellow-button">
              Become a Sponsor <ArrowUpRight />
            </Link>
          </div>
          <div className="sponsor-hero-right">
            <span>PEOPLE</span>
            <span>PARTNERSHIPS</span>
            <span>OPPORTUNITIES</span>
            <div className="sponsor-hero-right-line" />
            <span>A STRONGER</span>
            <span>TOMORROW</span>
            <p className="sponsor-hero-script">Greater Together</p>
          </div>
        </div>
      </section>

      <section className="sponsor-purpose">
        <div className="sponsor-two-column">
          <div className="sponsor-purpose-copy">
            <SectionLabel>THE PURPOSE</SectionLabel>
            <h2>
              When we come together, <span>we create more.</span>
            </h2>
            <p>
              ShunLink believes that meaningful progress in logistics happens
              when organizations, communities and industry participants work
              together. Sponsorship is one way we extend that belief beyond our
              platform — by supporting learning, capability building and
              initiatives that strengthen the ecosystem.
            </p>
            <p>
              From co-learning and skill development to entrepreneurship and
              community growth, we aim to connect partners with programs that
              create real opportunity for people and businesses across
              transportation and supply chains.
            </p>
          </div>
          <div className="sponsor-purpose-flow" aria-label="Sponsorship impact pathway">
            {purposeSteps.map((step, index) => (
              <div className="sponsor-purpose-step-wrap" key={step.title}>
                {index > 0 && (
                  <span className="sponsor-purpose-arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <div className="sponsor-purpose-step">
                  <div className="sponsor-purpose-circle">
                    <PurposeIcon kind={step.kind} />
                  </div>
                  <strong>{step.title}</strong>
                  <small>{step.description}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sponsor-enable">
        <div className="sponsor-section-header">
          <div>
            <SectionLabel>WHAT SPONSORSHIP CAN ENABLE</SectionLabel>
            <h2>
              From capability to <span>opportunity.</span>
            </h2>
          </div>
          <p>
            We aim to contribute to initiatives and attract sponsorships that
            support learning, capability building and sustainable growth across
            the logistics ecosystem.
          </p>
        </div>
        <div className="sponsor-enable-grid">
          <EnableCard
            title="Co-Learning"
            description="Support learning platforms and industry awareness initiatives."
            imageSrc="/brand/sponsorship-enable-colearning.webp"
            imageAlt="Executive presenting to colleagues in a conference room"
            icon={<CardIcon kind="book"  />}
            iconTone="yellow"
          />
          <EnableCard
            title="Skill Development"
            description="Enable training, professional certifications and capability building."
            imageSrc="/brand/sponsorship-enable-skills.webp"
            imageAlt="Logistics workers in safety gear discussing work in a warehouse"
            icon={<CardIcon kind="people" />}
            iconTone="blue"
          />
          <EnableCard
            title="Entrepreneurship"
            description="Support individuals and emerging businesses through grants and entrepreneurship initiatives."
            imageSrc="/brand/sponsorship-enable-entrepreneurship.webp"
            imageAlt="Delivery professional standing in front of a logistics truck"
            icon={<CardIcon kind="bulb" />}
            iconTone="green"
          />
          <EnableCard
            title="Community Growth"
            description="Programs designed to improve livelihoods, promote digital adoption and create long-term opportunities."
            imageSrc="/brand/sponsorship-enable-community.webp"
            imageAlt="Highway winding through green hills at sunset"
            icon={<CardIcon kind="leaf" />}
            iconTone="forest"
          />
        </div>
      </section>

      <section className="sponsor-partners">
        <div className="sponsor-section-header">
          <div>
            <SectionLabel>WHO CAN PARTNER</SectionLabel>
            <h2>
              Let&apos;s build <span>impact together.</span>
            </h2>
          </div>
          <p>
            We welcome corporates, CSR partners, foundations, educational
            institutions, industry bodies and development organizations
            interested in collaborating with us to create lasting impact.
          </p>
        </div>
        <div className="sponsor-partners-row">
          {partners.map((partner, index) => (
            <div className="sponsor-partner-item" key={partner.label}>
              {index > 0 && (
                <span className="sponsor-partner-divider" aria-hidden="true" />
              )}
              <span className="sponsor-partner-icon">
                <PartnerIcon kind={partner.kind} />
              </span>
              <span>{partner.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="sponsor-cta" id="sponsor-contact">
        <SvgImage
          className="sponsor-cta-background"
          src="/brand/sponsorship-cta-bg.webp"
        />
        <div className="sponsor-cta-overlay" />
        <div className="sponsor-cta-content">
          <div className="sponsor-cta-left">
            <SectionLabel>LET&apos;S MAKE A DIFFERENCE</SectionLabel>
            <h2>
              Turn sponsorship into <span>lasting impact.</span>
            </h2>
            <p>
              Connect with us to explore sponsorship opportunities that support
              learning, capability building and growth across the logistics
              ecosystem.
            </p>
          </div>
          <div className="sponsor-cta-panel">
            <span className="sponsor-cta-envelope">
              <EnvelopeIcon />
            </span>
            <div className="sponsor-cta-panel-copy">
              <span>Write to us</span>
              <a href="mailto:info@shunlink.in">info@shunlink.in</a>
            </div>
            <Link href="mailto:info@shunlink.in" className="sponsor-yellow-button">
              Start a Conversation <ArrowUpRight />
            </Link>
          </div>
          <div className="sponsor-cta-right">
            <span>PEOPLE</span>
            <span>SKILLS</span>
            <span>BUSINESSES</span>
            <span>COMMUNITIES</span>
            <div className="sponsor-cta-right-line" />
            <span>A BRIGHTER</span>
            <span>TOMORROW</span>
          </div>
        </div>
      </section>
    </div>
  );
}
