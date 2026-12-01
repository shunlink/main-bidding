"use client";

import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import { TrackingCardTimes } from "./tracking-card-times";
import "./full-truckload.css";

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
    <div className="ftl-section-label">
      <span className="ftl-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const advantageCards = [
  {
    title: "AI-enabled Matching",
    description: "Intelligent pairing of load requirements with verified fleet capacity.",
    tone: "purple" as const,
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
      </>
    ),
  },
  {
    title: "Real-time Tracking",
    description: "Live visibility across loading, transit and delivery milestones.",
    tone: "green" as const,
    icon: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4l3 2" />
      </>
    ),
  },
  {
    title: "Transparent Pricing",
    description: "Clear commercial scope discussed before you confirm a movement.",
    tone: "orange" as const,
    icon: (
      <>
        <path d="M12 3v18M8 7h6a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7" />
      </>
    ),
  },
  {
    title: "Digital Documentation",
    description: "Shipment records and handover details in one connected workflow.",
    tone: "blue" as const,
    icon: (
      <>
        <path d="M8 4h8l4 4v12H8z" />
        <path d="M16 4v4h4M11 13h6M11 17h4" />
      </>
    ),
  },
  {
    title: "Shipment Visibility",
    description: "Status updates for teams at origin, in transit and at destination.",
    tone: "teal" as const,
    icon: (
      <>
        <path d="M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
  },
  {
    title: "Fleet Compliance",
    description: "Verified operators aligned to documentation and safety expectations.",
    tone: "forest" as const,
    icon: (
      <>
        <path d="M12 3 4 7v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V7l-8-4Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
];

const useCases = [
  {
    title: "Raw Materials",
    description: "Move inputs reliably to where production needs them.",
    image: "/brand/ftl-use-case-raw-materials.webp",
    alt: "Steel coils stacked at an industrial yard",
  },
  {
    title: "Finished Goods",
    description: "Support distribution from manufacturing to markets.",
    image: "/brand/ftl-use-case-finished-goods.webp",
    alt: "Forklift loading pallets at a warehouse dock",
  },
  {
    title: "Inter-city Transportation",
    description: "Connect locations across India with dedicated capacity.",
    image: "/brand/ftl-use-case-intercity.webp",
    alt: "Truck crossing a long highway bridge",
  },
];

const steps = [
  {
    num: "01",
    title: "Share Your Requirement",
    description: "Route, cargo, vehicle needs and dispatch timing in one place.",
    icon: (
      <>
        <path d="M8 5h10v14H8z" />
        <path d="M11 9h4M11 12h4M11 15h2" />
      </>
    ),
  },
  {
    num: "02",
    title: "Intelligent Matching",
    description: "AI-enabled pairing with verified fleet operators on your lane.",
    icon: (
      <>
        <circle cx="6" cy="12" r="2" />
        <circle cx="18" cy="6" r="2" />
        <circle cx="18" cy="18" r="2" />
        <path d="m8 11 8-4m-8 3 8 5" />
      </>
    ),
  },
  {
    num: "03",
    title: "Move With Visibility",
    description: "Track loading, transit and delivery with live status updates.",
    icon: (
      <>
        <path d="M3 14h12l3 4h4V8H3z" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="17" cy="18" r="2" />
        <path d="M16 10v2M19 8v4" />
      </>
    ),
  },
  {
    num: "04",
    title: "Complete & Optimize",
    description: "Close the loop with documentation and insights for the next move.",
    icon: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
  },
];

export function FullTruckload() {
  return (
    <div className="ftl-page">
      <section className="ftl-hero">
        <SvgImage className="ftl-hero-bg" src="/brand/ftl-hero-truck-highway.webp" alt="" />
        <div className="ftl-hero-overlay" />
        <div className="ftl-container ftl-hero-inner">
          <div>
            <SectionLabel>PRODUCTS · FULL TRUCKLOAD (FTL)</SectionLabel>
            <h1>
              The right truck. The right load. The right <em>connection.</em>
            </h1>
            <p className="ftl-hero-lead">
              ShunLink&apos;s AI-enabled marketplace connects businesses with verified fleet
              operators — dedicated capacity, real-time visibility and pan-India reach in one
              connected FTL experience.
            </p>
            <div className="ftl-hero-actions">
              <Link href="/enquire" className="ftl-btn-primary">
                Let's Ship <ArrowUpRight />
              </Link>
            </div>
            <ul className="ftl-hero-trust">
              <li>
                <span className="ftl-trust-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M12 3 4 7v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V7l-8-4Z" strokeWidth="1.6" />
                  </svg>
                </span>
                Verified Fleet Operators
              </li>
              <li>
                <span className="ftl-trust-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="8" strokeWidth="1.6" />
                    <path d="M12 8v4l3 2" strokeWidth="1.6" />
                  </svg>
                </span>
                Real-time Tracking
              </li>
              <li>
                <span className="ftl-trust-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M12 21s7-4.5 7-10a7 7 0 1 0-14 0c0 5.5 7 10 7 10Z" strokeWidth="1.6" />
                    <circle cx="12" cy="11" r="2.5" strokeWidth="1.6" />
                  </svg>
                </span>
                Pan-India Coverage
              </li>
            </ul>
          </div>
          <div className="ftl-hero-aside">
            <p className="ftl-hero-script ftl-script">
              Dedicated Capacity For A Stronger Tomorrow
            </p>
            <div className="ftl-tracking-card">
              <div className="ftl-tracking-status">
                <span /> In Transit
              </div>
              <div className="ftl-tracking-id">MH 12 AB 1234</div>
              <div className="ftl-tracking-route">Bengaluru → Delhi</div>
              <div className="ftl-tracking-progress" aria-hidden="true" />
              <div className="ftl-tracking-dots" aria-hidden="true">
                <span className="is-active" />
                <span className="is-active" />
                <span />
              </div>
              <TrackingCardTimes startLabel="Loaded" className="ftl-tracking-times" />
              <Link href="/enquire" className="ftl-tracking-link">
                Live Tracking <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="ftl-what">
        <div className="ftl-container ftl-what-grid">
          <div className="ftl-what-copy">
            <SectionLabel>WHAT IS SHUNLINK FTL?</SectionLabel>
            <h2>
              Dedicated capacity, <em>without the complexity.</em>
            </h2>
            <p>
              Full Truckload from ShunLink is a dedicated transportation solution — one vehicle,
              one shipment, end-to-end coordination. Share your requirement and we connect you
              with verified operators matched to your route, cargo and timing.
            </p>
          </div>
          <div className="ftl-feature-cards">
            <article className="ftl-feature-card">
              <div className="ftl-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M2 14h14l3 4h5V8H2z" />
                  <circle cx="7" cy="18" r="2" />
                  <circle cx="17" cy="18" r="2" />
                </svg>
              </div>
              <h3>Dedicated Vehicle</h3>
              <p>Exclusive truck capacity for your shipment from load to unload.</p>
            </article>
            <article className="ftl-feature-card">
              <div className="ftl-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3 4 7v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V7l-8-4Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <h3>Verified Capacity</h3>
              <p>Fleet operators vetted for reliability, compliance and lane fit.</p>
            </article>
            <article className="ftl-feature-card">
              <div className="ftl-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="2.5" />
                </svg>
              </div>
              <h3>End-to-End Visibility</h3>
              <p>Track milestones from placement through delivery with live updates.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="ftl-how">
        <SvgImage
          className="ftl-how-bg"
          src="/brand/ftl-hero-truck-highway.webp"
          alt=""
        />
        <div className="ftl-how-overlay" />
        <div className="ftl-container">
          <div className="ftl-how-header">
            <div>
              <SectionLabel>HOW IT WORKS</SectionLabel>
              <h2>
                From requirement to <em>delivery.</em>
              </h2>
            </div>
            <p className="ftl-how-note">
              Powered by technology. Built for real movement.
            </p>
          </div>
          <div className="ftl-steps" aria-label="FTL process">
            {steps.map((step, index) => (
              <div className="ftl-step-wrap" key={step.num}>
                {index > 0 && (
                  <span className="ftl-step-arrow" aria-hidden="true">→</span>
                )}
                <article className="ftl-step">
                  <div className="ftl-step-icon">
                    <svg viewBox="0 0 24 24">{step.icon}</svg>
                  </div>
                  <span className="ftl-step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ftl-advantage">
        <div className="ftl-container">
          <div className="ftl-section-header">
            <div>
              <SectionLabel>THE FTL ADVANTAGE</SectionLabel>
              <h2>
                Everything you need to <em>move with confidence.</em>
              </h2>
            </div>
            <p>
              Intelligent matching, live tracking and transparent commercial scope — built for
              teams that need dedicated capacity without operational friction.
            </p>
          </div>
          <div className="ftl-advantage-grid">
            {advantageCards.map(card => (
              <article className="ftl-advantage-card" key={card.title}>
                <div
                  className={`ftl-advantage-icon ftl-advantage-icon-tone-${card.tone}`}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24">{card.icon}</svg>
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ftl-usecases">
        <div className="ftl-container">
          <div className="ftl-section-header">
            <div>
              <SectionLabel>BUILT FOR DIFFERENT MOVEMENTS</SectionLabel>
              <h2>
                One FTL solution. <em>Different business movements.</em>
              </h2>
            </div>
            <p>
              Whether you move raw inputs, finished inventory or long-haul freight between
              cities, dedicated FTL capacity adapts to your operating rhythm.
            </p>
          </div>
          <div className="ftl-usecase-grid">
            {useCases.map(item => (
              <article className="ftl-usecase-card" key={item.title}>
                <div className="ftl-usecase-image">
                  <SvgImage src={item.image} alt={item.alt} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ftl-outcomes">
        <div className="ftl-container">
          <div className="ftl-outcomes-header">
            <div>
              <SectionLabel>BUSINESS OUTCOMES</SectionLabel>
              <h2>
                Move <em>more efficiently.</em>
              </h2>
            </div>
            <p>
              Dedicated FTL capacity helps reduce delays, clarify costs and improve how your
              supply chain performs — from placement to proof of delivery.
            </p>
          </div>
          <div className="ftl-outcomes-row">
            <div className="ftl-outcome">
              <span className="ftl-outcome-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8v4l3 2" />
                </svg>
              </span>
              <span>Reduce transit delays</span>
            </div>
            <div className="ftl-outcome">
              <span className="ftl-outcome-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M5 19V5M10 19V11M15 19V8M20 19V3" />
                </svg>
              </span>
              <span>Optimize logistics costs</span>
            </div>
            <div className="ftl-outcome">
              <span className="ftl-outcome-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
                </svg>
              </span>
              <span>Improve supply chain performance</span>
            </div>
            <div className="ftl-outcome">
              <span className="ftl-outcome-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3c-4 0-7 3-7 7 0 3 1.5 5.5 4 7v4h6v-4c2.5-1.5 4-4 4-7 0-4-3-7-7-7Z" />
                </svg>
              </span>
              <span>Maximize fleet utilization and minimize empty runs</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ftl-cta" id="enquire">
        <div className="ftl-cta-left">
          <SectionLabel>READY TO MOVE?</SectionLabel>
          <h2>Have freight to move?</h2>
          <p>
            Tell us about your route, cargo and timing. Our team will discuss dedicated FTL
            capacity matched to your requirement.
          </p>
          <div className="ftl-cta-actions">

            <Link href="/enquire" className="ftl-btn-dark-outline">
              Talk to our team
            </Link>
          </div>
        </div>
        <div className="ftl-cta-right">
          <SvgImage className="ftl-cta-bg" src="/brand/ftl-cta-truck-sunset.webp" alt="" />
          <p className="ftl-cta-script ftl-script">Moving Business Forward Together</p>
        </div>
      </section>
    </div>
  );
}
