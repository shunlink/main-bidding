import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import {
  defaultMediaStories,
  formatMediaStoryDate,
  mediaStoriesViewAllHref,
  type MediaStory,
} from "./media-stories";
import "./media-corner.css";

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
    <div className="media-section-label">
      <span className="media-yellow-dot" />
      <span>{children}</span>
    </div>
  );
}

function TopicIcon({
  tone,
  kind,
}: {
  tone: "orange" | "blue" | "green" | "purple";
  kind: "truck" | "gear" | "people" | "building";
}) {
  const icons = {
    truck: (
      <>
        <path d="M4 10h14v12H4zM18 14h4l3 4v6H18z" />
        <circle cx="9" cy="24" r="2.5" />
        <circle cx="21" cy="24" r="2.5" />
      </>
    ),
    gear: (
      <>
        <circle cx="16" cy="16" r="5" />
        <path d="M16 10V7M16 25v-3M22 16h3M7 16H4M19.5 11.5l2-2M10.5 20.5l-2 2M19.5 20.5l2 2M10.5 11.5l-2-2" />
      </>
    ),
    people: (
      <>
        <circle cx="12" cy="11" r="3.5" />
        <circle cx="22" cy="12" r="3" />
        <path d="M5 26c0-5 3-8 7-8s7 3 7 8M17 26c0-4 2.5-7 5-7s5 3 5 7" />
      </>
    ),
    building: (
      <>
        <path d="M6 28V10l10-3v21M16 28V14h12v14M10 14h3m-3 5h3m-3 5h3m10-5h3m-3 5h3" />
        <path d="M4 28h24" />
      </>
    ),
  };
  return (
    <span className={`media-topic-icon media-topic-icon-${tone}`}>
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        {icons[kind]}
      </svg>
    </span>
  );
}

function TopicCard({
  title,
  description,
  tone,
  kind,
}: {
  title: string;
  description: string;
  tone: "orange" | "blue" | "green" | "purple";
  kind: "truck" | "gear" | "people" | "building";
}) {
  return (
    <article className="media-topic-card">
      <TopicIcon tone={tone} kind={kind} />
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="media-topic-arrow" aria-hidden="true">
        <ArrowUpRight />
      </span>
    </article>
  );
}

function StoryCard({ story }: { story: MediaStory }) {
  const external = /^https?:\/\//i.test(story.href);
  const content = (
    <>
      <div className="media-story-image">
        <img src={story.imageUrl} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="media-story-body">
        <div className="media-story-meta">
          <span className="media-story-category">{story.category}</span>
          <span className="media-story-publication">{story.publication}</span>
        </div>
        <h3>{story.title}</h3>
        <div className="media-story-footer">
          <time dateTime={story.publishedAt}>
            {formatMediaStoryDate(story.publishedAt)}
          </time>
          <span className="media-story-read">
            Read Story <ArrowUpRight />
          </span>
        </div>
      </div>
    </>
  );

  if (external) {
    return (
      <a
        className="media-story-card"
        href={story.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </a>
    );
  }

  return (
    <Link className="media-story-card" href={story.href}>
      {content}
    </Link>
  );
}

function EnvelopeIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="24" height="16" rx="1.5" />
      <path d="M4 10 16 20 28 10" />
    </svg>
  );
}

const topics = [
  {
    title: "Industry & Logistics",
    description: "Insights and conversations around India's logistics ecosystem.",
    tone: "orange" as const,
    kind: "truck" as const,
  },
  {
    title: "Technology & Innovation",
    description: "AI, technology and the evolution of logistics.",
    tone: "blue" as const,
    kind: "gear" as const,
  },
  {
    title: "Entrepreneurship & People",
    description: "Entrepreneurship, driver empowerment and inclusive growth.",
    tone: "green" as const,
    kind: "people" as const,
  },
  {
    title: "ShunLink",
    description: "Company milestones, partnerships and initiatives.",
    tone: "purple" as const,
    kind: "building" as const,
  },
];

export function MediaCorner({ stories }: { stories: MediaStory[] }) {
  const viewAllHref = mediaStoriesViewAllHref();
  const featuredStories = stories.length > 0 ? stories : defaultMediaStories;

  return (
    <div className="media-page">
      <section className="media-hero">
        <SvgImage
          className="media-hero-background"
          src="/brand/media-hero-bg.webp"
        />
        <div className="media-hero-overlay" />
        <div className="media-hero-content">
          <div className="media-hero-left">
            <SectionLabel>COMMUNITY · MEDIA CORNER</SectionLabel>
            <h1>
              Stories shaping the future of <span>logistics.</span>
            </h1>
            <p className="media-hero-description">
              ShunLink is committed to driving meaningful conversations around
              logistics, technology, entrepreneurship, driver empowerment and
              inclusive economic growth.
            </p>
            <Link href="/enquiry" className="media-yellow-button">
              Media Enquiries <ArrowUpRight />
            </Link>
          </div>
          <div className="media-hero-right">
            <span>REAL STORIES.</span>
            <span>BIGGER OPPORTUNITIES.</span>
            <div className="media-hero-right-line" />
            <span>THE SHUNLINK</span>
            <span>PERSPECTIVE</span>
          </div>
        </div>
      </section>

      <section className="media-topics">
        <div className="media-section-header">
          <div>
            <SectionLabel>WHAT WE TALK ABOUT</SectionLabel>
            <h2>
              Conversations for a more connected <span>tomorrow.</span>
            </h2>
          </div>
          <p>
            From industry insights to innovations and people stories, our media
            coverage highlights the conversations that are shaping a stronger,
            more inclusive logistics ecosystem.
          </p>
        </div>
        <div className="media-topics-grid">
          {topics.map((topic) => (
            <TopicCard key={topic.title} {...topic} />
          ))}
        </div>
      </section>

      <section className="media-stories" id="media-stories">
        <div className="media-stories-header">
          <div>
            <SectionLabel>IN THE CONVERSATION</SectionLabel>
            <h2>
              Media stories & <span>highlights.</span>
            </h2>
            <p className="media-stories-intro">
              A glimpse of how ShunLink is being featured across industry
              platforms and media publications.
            </p>
          </div>
          {viewAllHref.startsWith("http") ? (
            <a
              className="media-view-all"
              href={viewAllHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              View All Stories <ArrowUpRight />
            </a>
          ) : (
            <Link className="media-view-all" href={viewAllHref}>
              View All Stories <ArrowUpRight />
            </Link>
          )}
        </div>
        <div className="media-stories-grid">
          {featuredStories.map((story) => (
            <StoryCard key={story.slug} story={story} />
          ))}
        </div>
      </section>

      <section className="media-enquiries" id="media-enquiries">
        <SvgImage
          className="media-enquiries-background"
          src="/brand/media-enquiry-bg.webp"
        />
        <div className="media-enquiries-overlay" />
        <div className="media-enquiries-content">
          <SectionLabel>MEDIA ENQUIRIES</SectionLabel>
          <h2>
            Want to talk about <span>ShunLink?</span>
          </h2>
          <p>
            For media enquiries, interviews, industry conversations or content
            collaborations, we&apos;d love to hear from you.
          </p>
          <a
            className="media-yellow-button media-enquiries-button"
            href="mailto:info@shunlink.in"
          >
            <EnvelopeIcon />
            <span>
              Write to us <strong>info@shunlink.in</strong>
            </span>
            <ArrowUpRight />
          </a>
        </div>
      </section>
    </div>
  );
}
