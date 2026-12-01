import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  Handshake,
  HeartHandshake,
  HeartPulse,
  Landmark,
  Leaf,
  Truck,
  UserRound,
  Users,
  UsersRound,
} from "lucide-react";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import "./green-pencil-foundation.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="gpf-section-label">
      <span className="gpf-green-dot" />
      <span>{children}</span>
    </div>
  );
}

function PurposePillar({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="gpf-purpose-pillar">
      <span className="gpf-purpose-icon">{icon}</span>
      <strong>{title}</strong>
      <small>{description}</small>
    </div>
  );
}

function ChangeCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="gpf-change-card">
      <span className="gpf-change-icon">{icon}</span>
      <strong>{title}</strong>
      <p>{description}</p>
    </article>
  );
}

function ServeCard({
  title,
  lines,
  imageSrc,
  imageAlt,
  icon,
}: {
  title: string;
  lines: [string, string];
  imageSrc: string;
  imageAlt: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="gpf-serve-card">
      <div className="gpf-serve-image">
        <img src={imageSrc} alt={imageAlt} loading="lazy" decoding="async" />
        <span className="gpf-serve-badge">{icon}</span>
      </div>
      <div className="gpf-serve-text">
        <h3>{title}</h3>
        <p>{lines[0]}</p>
        <p>{lines[1]}</p>
      </div>
    </article>
  );
}

function PartnerIcon({
  label,
  icon,
}: {
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="gpf-partner-item">
      <span className="gpf-partner-icon">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

const serveCards = [
  {
    title: "Drivers & Pilots",
    lines: [
      "Support for education, skills and wellbeing.",
      "Building stronger livelihoods on the road.",
    ] as [string, string],
    imageSrc: "/brand/gpf-serve-drivers.webp",
    imageAlt: "Smiling truck driver portrait",
    icon: <Truck aria-hidden="true" />,
  },
  {
    title: "Families",
    lines: [
      "Programmes that strengthen households.",
      "Health, education and financial awareness.",
    ] as [string, string],
    imageSrc: "/brand/gpf-serve-families.webp",
    imageAlt: "Family smiling together",
    icon: <UsersRound aria-hidden="true" />,
  },
  {
    title: "Women & Communities",
    lines: [
      "Inclusive initiatives for local leaders.",
      "Skills, safety and community resilience.",
    ] as [string, string],
    imageSrc: "/brand/gpf-serve-women.webp",
    imageAlt: "Women in community conversation",
    icon: <UserRound aria-hidden="true" />,
  },
  {
    title: "Underserved Communities",
    lines: [
      "Access to learning and opportunity.",
      "Long-term support for sustainable growth.",
    ] as [string, string],
    imageSrc: "/brand/gpf-serve-communities.webp",
    imageAlt: "Young boys in community setting",
    icon: <Users aria-hidden="true" />,
  },
];

export function GreenPencilFoundation() {
  return (
    <div className="gpf-page">
      <section className="gpf-hero">
        <SvgImage
          className="gpf-hero-background"
          src="/brand/gpf-hero-bg.webp"
        />
        <div className="gpf-hero-overlay" />
        <div className="gpf-hero-content">
          <div className="gpf-hero-left">
            <SectionLabel>COMMUNITY · GREEN PENCIL FOUNDATION</SectionLabel>
            <h1>
              Empowering Minds.
              <br />
              <span>Sustaining Earth.</span>
            </h1>
            <p className="gpf-hero-description">
              Building healthier communities, stronger livelihoods and a more
              inclusive future for the people who power our economy.
            </p>
            <Link href="/enquire" className="gpf-yellow-button">
              Learn More <ArrowUpRight />
            </Link>
          </div>
          <div className="gpf-hero-right">
            <span>PEOPLE</span>
            <span>PROGRESS</span>
            <span>A CLEANER</span>
            <span>TOMORROW</span>
            <p className="gpf-hero-script">Small Steps Big Change</p>
          </div>
        </div>
      </section>

      <section className="gpf-purpose">
        <div className="gpf-two-column">
          <div className="gpf-purpose-copy">
            <SectionLabel>OUR PURPOSE</SectionLabel>
            <h2>
              Behind every journey
              <br />
              <span>is a person.</span>
            </h2>
            <p>
              Green Pencil Foundation works with drivers, pilots and underserved
              communities connected to India&apos;s logistics ecosystem —
              supporting education, livelihoods, inclusion and sustainability
              beyond the road.
            </p>
          </div>
          <div className="gpf-purpose-pillars">
            <PurposePillar
              title="Education"
              description="Learning for brighter futures"
              icon={<GraduationCap aria-hidden="true" />}
            />
            <PurposePillar
              title="Livelihood"
              description="Skills for better opportunities"
              icon={<BriefcaseBusiness aria-hidden="true" />}
            />
            <PurposePillar
              title="Inclusion"
              description="Stronger, healthier communities"
              icon={<HeartHandshake aria-hidden="true" />}
            />
            <PurposePillar
              title="Sustainability"
              description="A cleaner, greener tomorrow"
              icon={<Leaf aria-hidden="true" />}
            />
          </div>
        </div>
      </section>

      <section className="gpf-change">
        <div className="gpf-section-header">
          <div>
            <SectionLabel>WHAT WE WANT TO CHANGE</SectionLabel>
            <h2>
              From opportunity
              <br />
              <span>to lasting impact.</span>
            </h2>
          </div>
          <p>
            We focus on practical pathways — from education and skills to
            healthcare, financial literacy and environmental resilience — so
            opportunity becomes lasting impact.
          </p>
        </div>
        <div className="gpf-change-flow">
          <ChangeCard
            title="Learn"
            description="Education, skills and certifications"
            icon={<BookOpen aria-hidden="true" />}
          />
          <span className="gpf-change-arrow" aria-hidden="true">
            →
          </span>
          <ChangeCard
            title="Grow"
            description="Livelihood, entrepreneurship and career development"
            icon={<BarChart3 aria-hidden="true" />}
          />
          <span className="gpf-change-arrow" aria-hidden="true">
            →
          </span>
          <ChangeCard
            title="Thrive"
            description="Healthcare, social security and financial literacy"
            icon={<HeartPulse aria-hidden="true" />}
          />
          <span className="gpf-change-arrow" aria-hidden="true">
            →
          </span>
          <ChangeCard
            title="Sustain"
            description="Environment, climate resilience and community development"
            icon={<Leaf aria-hidden="true" />}
          />
        </div>
      </section>

      <section className="gpf-serve">
        <div className="gpf-section-header gpf-serve-header">
          <div>
            <SectionLabel>THE PEOPLE WE SERVE</SectionLabel>
            <h2>
              For the people who
              <br />
              <span>keep India moving.</span>
            </h2>
          </div>
          <p>
            Our programmes reach the people and communities who keep
            India&apos;s supply chains moving — and the families and
            neighbourhoods around them.
          </p>
        </div>
        <div className="gpf-serve-grid">
          {serveCards.map((card) => (
            <ServeCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      <section className="gpf-philosophy">
        <SvgImage
          className="gpf-philosophy-background"
          src="/brand/gpf-philosophy-bg.webp"
        />
        <div className="gpf-philosophy-overlay" />
        <p className="gpf-philosophy-script" aria-hidden="true">
          <span>People</span>
          <span>Communities</span>
          <span>A Greener</span>
          <span>Tomorrow</span>
        </p>
        <div className="gpf-philosophy-panel">
          <SectionLabel>OUR PHILOSOPHY</SectionLabel>
          <h2>
            Empowering Minds.
            <br />
            <span>Sustaining Earth.</span>
          </h2>
          <p>
            We believe sustainable change begins with people — through
            education, inclusion and environmental stewardship that strengthens
            communities for generations to come.
          </p>
          <span className="gpf-philosophy-leaf" aria-hidden="true">
            <Leaf aria-hidden="true" />
          </span>
        </div>
      </section>

      <section className="gpf-collective" id="collective-action">
        <div className="gpf-collective-inner">
          <div className="gpf-collective-main">
            <h2>Change takes all of us.</h2>
            <p>
              We bring together corporates, governments, institutions, community
              leaders and citizens to create programmes that deliver meaningful,
              measurable impact.
            </p>
            <Link href="/enquire" className="gpf-yellow-button">
              Partner with Green Pencil <ArrowUpRight />
            </Link>
          </div>
          <div className="gpf-collective-partners">
            <PartnerIcon
              label="Corporates"
              icon={<Building2 aria-hidden="true" />}
            />
            <PartnerIcon
              label="Governments"
              icon={<Landmark aria-hidden="true" />}
            />
            <PartnerIcon
              label="Institutions"
              icon={<GraduationCap aria-hidden="true" />}
            />
            <PartnerIcon
              label="Community Leaders"
              icon={<Handshake aria-hidden="true" />}
            />
            <PartnerIcon
              label="Citizens"
              icon={<UserRound aria-hidden="true" />}
            />
          </div>
          <p className="gpf-collective-script" aria-hidden="true">
            Together for a better Tomorrow
          </p>
        </div>
      </section>
    </div>
  );
}
