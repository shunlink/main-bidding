import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Lightbulb,
  Plane,
  Ship,
  Train,
  Truck,
  Waves,
} from "lucide-react";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import {
  defaultLogisticsTriviaItems,
  formatLogisticsTriviaDate,
  logisticsTriviaCardItems,
  logisticsTriviaViewAllHref,
  type LogisticsTriviaItem,
} from "./logistics-trivia-articles";
import "./logistics-trivia.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="trivia-section-label">
      <span className="trivia-yellow-dot" />
      <span>{children}</span>
    </div>
  );
}

function CoverCard({
  title,
  bullets,
  tone,
  icon,
}: {
  title: string;
  bullets: string[];
  tone: "green" | "teal" | "purple" | "lime" | "forest";
  icon: React.ReactNode;
}) {
  return (
    <article className="trivia-cover-card">
      <span  className={`trivia-cover-icon trivia-cover-icon-${tone}`}>{icon}</span>
      <h3>{title}</h3>
      <ul>
        {bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      <span className="trivia-cover-arrow" aria-hidden="true">
        <ArrowUpRight />
      </span>
    </article>
  );
}

function ArticleCard({ item }: { item: LogisticsTriviaItem }) {
  const external = /^https?:\/\//i.test(item.href);
  const meta = `${item.readMinutes} min read | ${formatLogisticsTriviaDate(item.publishedAt)}`;
  const body = (
    <>
      <div className="trivia-article-image">
        <img src={item.imageUrl} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="trivia-article-body">
        <span
          className={`trivia-article-tag trivia-article-tag-${item.categoryTone}`}
        >
          {item.category}
        </span>
        <h3>{item.title}</h3>
        <div className="trivia-article-footer">
          <span>{meta}</span>
          <span className="trivia-article-arrow" aria-hidden="true">
            <ArrowUpRight />
          </span>
        </div>
      </div>
    </>
  );

  if (external) {
    return (
      <a
        className="trivia-article-card"
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        data-trivia-kind={item.kind}
      >
        {body}
      </a>
    );
  }

  return (
    <Link
      className="trivia-article-card"
      href={item.href}
      data-trivia-kind={item.kind}
    >
      {body}
    </Link>
  );
}

const coverTopics = [
  {
    title: "Policy & Government",
    tone: "green" as const,
    bullets: [
      "PM Gati Shakti",
      "National Logistics Policy",
      "Government initiatives & reforms",
    ],
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M8 6h16v20H8zM12 10h8M12 14h8M12 18h5" />
      </svg>
    ),
  },
  {
    title: "Infrastructure",
    tone: "teal" as const,
    bullets: ["MMLPs", "Freight infrastructure", "Transport networks"],
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M6 26V12l10-4v18M16 26V10h10v16M10 14h3m-3 4h3" />
      </svg>
    ),
  },
  {
    title: "Multimodal Logistics",
    tone: "purple" as const,
    bullets: ["Road, Rail, Ports", "Airports", "Inland waterways"],
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="8" cy="16" r="3" />
        <circle cx="24" cy="8" r="3" />
        <circle cx="24" cy="24" r="3" />
        <path d="m11 15 10-6m-10 9 10 6" />
      </svg>
    ),
  },
  {
    title: "Digital Logistics",
    tone: "lime" as const,
    bullets: [
      "Technology adoption",
      "Digital transformation",
      "Connected logistics",
    ],
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="5" y="8" width="22" height="14" rx="1.5" />
        <path d="M5 24h22M11 28h10" />
      </svg>
    ),
  },
  {
    title: "Industry & Best Practices",
    tone: "forest" as const,
    bullets: [
      "Transportation",
      "Supply chain practices",
      "Operational developments",
    ],
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="12" cy="11" r="3.5" />
        <circle cx="22" cy="12" r="3" />
        <path d="M5 26c0-5 3-8 7-8s7 3 7 8M17 26c0-4 2.5-7 5-7s5 3 5 7" />
      </svg>
    ),
  },
];

const transportModes = [
  { label: "Road", icon: "road" },
  { label: "Rail", icon: "rail" },
  { label: "Ports", icon: "ports" },
  { label: "Air", icon: "air" },
  { label: "Waterways", icon: "water" },
] as const;

function TransportIcon({ kind }: { kind: (typeof transportModes)[number]["icon"] }) {
  const icons = {
    road: Truck,
    rail: Train,
    ports: Ship,
    air: Plane,
    water: Waves,
  };
  const Icon = icons[kind];
  return <Icon aria-hidden="true" />;
}

const audience = [
  {
    title: "Businesses",
    description:
      "Understand policy, infrastructure and industry changes shaping logistics decisions.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M6 28V10l10-3v21M16 28V14h12v14M10 14h3m-3 5h3" />
      </svg>
    ),
  },
  {
    title: "Fleet Operators",
    description:
      "Stay informed about developments impacting transportation and fleet operations.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M4 16h14l2-6h8l2 6h2v8H4zM10 24a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm14 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
      </svg>
    ),
  },
  {
    title: "Drivers & Professionals",
    description: "Build awareness and grow with the industry as it evolves.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="12" cy="11" r="3.5" />
        <circle cx="22" cy="12" r="3" />
        <path d="M5 26c0-5 3-8 7-8s7 3 7 8" />
      </svg>
    ),
  },
  {
    title: "Supply Chain Teams",
    description:
      "Stay updated on multimodal and digital logistics developments.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="5" />
        <path d="M16 10V7M16 25v-3M22 16h3M7 16H4" />
      </svg>
    ),
  },
];

export function LogisticsTrivia({ items }: { items: LogisticsTriviaItem[] }) {
  const viewAllHref = logisticsTriviaViewAllHref();
  const cardItems = logisticsTriviaCardItems(
    items.length > 0 ? items : defaultLogisticsTriviaItems,
  );

  return (
    <div className="trivia-page">
      <section className="trivia-hero">
        <SvgImage
          className="trivia-hero-background"
          src="/brand/trivia-hero-bg.webp"
        />
        <div className="trivia-hero-overlay" />
        <div className="trivia-hero-content">
          <div className="trivia-hero-main">
            <div className="trivia-hero-left">
              <SectionLabel>COMMUNITY · LOGISTICS TRIVIA</SectionLabel>
              <h1>
                Making logistics easier <span>to understand.</span>
              </h1>
              <p className="trivia-hero-description">
                Practical knowledge on India&apos;s evolving logistics and supply
                chain ecosystem — from policy and infrastructure to technology
                and multimodal connectivity.
              </p>
              <Link href="/enquire" className="trivia-yellow-button">
                Explore Articles <ArrowUpRight />
              </Link>
            </div>
            <div className="trivia-hero-right">
              <span>KNOWLEDGE TODAY.</span>
              <span>A MORE CONNECTED</span>
              <span>TOMORROW.</span>
            </div>
          </div>
          <div className="trivia-transport-bar" >
            {transportModes.map((mode) => (
              <div className="trivia-transport-item" key={mode.label}>
                <TransportIcon kind={mode.icon} />
                <span>{mode.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="trivia-cover">
        <div className="trivia-section-header">
          <div>
            <SectionLabel>WHAT WE COVER</SectionLabel>
            <h2>
              Key topics for a smarter <span>logistics ecosystem.</span>
            </h2>
          </div>
          <p>
            Explore practical insights across policy, infrastructure,
            multimodal connectivity, digital transformation and industry best
            practices — designed to make logistics easier to understand.
          </p>
        </div>
        <div className="trivia-cover-grid">
          {coverTopics.map((topic) => (
            <CoverCard key={topic.title} {...topic} />
          ))}
        </div>
      </section>

      <section className="trivia-articles" id="latest-articles">
        <div className="trivia-articles-header">
          <div>
            <SectionLabel>LATEST ARTICLES</SectionLabel>
            <h2>
              Explore Logistics <span>Trivia.</span>
            </h2>
            <p className="trivia-articles-intro">
              Short, practical articles that simplify complex logistics topics
              for businesses, operators and professionals.
            </p>
          </div>
          {viewAllHref.startsWith("http") ? (
            <a
              className="trivia-view-all"
              href={viewAllHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              View All Articles <ArrowUpRight />
            </a>
          ) : (
            <Link className="trivia-view-all" href={viewAllHref}>
              View All Articles <ArrowUpRight />
            </Link>
          )}
        </div>
        <div className="trivia-articles-grid">
          {cardItems.map((item) => (
            <ArticleCard key={item.slug} item={item} />
          ))}
        </div>
      </section>

      <section className="trivia-why">
        <SvgImage
          className="trivia-why-background"
          src="/brand/trivia-why-bg.webp"
        />
        <div className="trivia-why-overlay" />
        <div className="trivia-why-content">
          <div className="trivia-why-copy">
            <SectionLabel>WHY IT MATTERS</SectionLabel>
            <h2>
              Knowledge that <span>moves with the industry.</span>
            </h2>
            <p>
              India&apos;s logistics landscape is evolving rapidly — shaped by
              policy reforms, infrastructure investments, technology adoption
              and multimodal connectivity. Staying informed helps businesses,
              operators and professionals navigate change with clarity.
            </p>
          </div>
          <div className="trivia-why-flow" aria-label="How logistics trivia helps">
            <div className="trivia-why-step">
              <span className="trivia-why-icon">
                <BookOpen aria-hidden="true" />
              </span>
              <strong>Understand</strong>
              <small>Simplify complex topics.</small>
            </div>
            <span className="trivia-why-arrow" aria-hidden="true">
              →
            </span>
            <div className="trivia-why-step">
              <span className="trivia-why-icon">
                <Lightbulb aria-hidden="true" />
              </span>
              <strong>Apply</strong>
              <small>Use insights in real scenarios.</small>
            </div>
            <span className="trivia-why-arrow" aria-hidden="true">
              →
            </span>
            <div className="trivia-why-step">
              <span className="trivia-why-icon">
                <BarChart3 aria-hidden="true" />
              </span>
              <strong>Move Forward</strong>
              <small>More connected logistics ecosystem.</small>
            </div>
          </div>
        </div>
      </section>

      <section className="trivia-audience">
        <SectionLabel>WHO IT&apos;S FOR</SectionLabel>
        <h2>
          Built for everyone in the <span>logistics ecosystem.</span>
        </h2>
        <div className="trivia-audience-grid">
          {audience.map((item) => (
            <article className="trivia-audience-card" key={item.title}>
              <span className="trivia-audience-icon">{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
