"use client";

import {
  ArrowRight,
  BarChart3,
  Calendar,
  ClipboardList,
  Clock,
  Eye,
  Gauge,
  Lock,
  MoveUpRight,
  Package,
  Shield,
  Target,
  Truck,
  Warehouse,
} from "lucide-react";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import "./warehousing.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="wh-section-label">
      <span className="wh-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const moreThanSteps = [
  {
    title: "Receive",
    subtitle: "Inbound goods and verification",
    image: "/brand/wh-more-receive.webp",
    alt: "Warehouse receiving inbound goods",
  },
  {
    title: "Store",
    subtitle: "Safe and organized storage",
    image: "/brand/wh-more-store.webp",
    alt: "Organized warehouse storage aisles",
  },
  {
    title: "Manage",
    subtitle: "Inventory management and order processing",
    image: "/brand/wh-more-manage.webp",
    alt: "Order packing and inventory management",
  },
  {
    title: "Dispatch",
    subtitle: "Prepared for the next move",
    image: "/brand/wh-more-dispatch.webp",
    alt: "Outbound dispatch at warehouse dock",
  },
];

const flowSteps = [
  {
    num: "01",
    title: "Inbound",
    subtitle: "Receiving and inbound handling",
    Icon: Truck,
  },
  {
    num: "02",
    title: "Store",
    subtitle: "Safe and secure storage",
    Icon: Warehouse,
  },
  {
    num: "03",
    title: "Pick & Pack",
    subtitle: "Order fulfillment and dispatch preparation",
    Icon: ClipboardList,
  },
  {
    num: "04",
    title: "Outbound",
    subtitle: "Dispatched and distribution",
    Icon: Package,
  },
];

const storeItems = [
  "Safe and secure storage",
  "Inventory management",
  "Technology-enabled operations",
];

const fulfillItems = [
  "Order fulfillment and dispatch",
  "Pick, pack and ship",
  "Value-added packaging",
];

const moveItems = [
  "Inbound and outbound handling",
  "Cross-docking",
  "24x7 operational support",
];

const reliabilityPillars = [
  {
    title: "Safety",
    subtitle: "Disciplined handling",
    Icon: Shield,
  },
  {
    title: "Security",
    subtitle: "A trusted environment",
    Icon: Lock,
  },
  {
    title: "Accuracy",
    subtitle: "Managed with precision",
    Icon: Target,
  },
  {
    title: "Speed",
    subtitle: "Efficient operations",
    Icon: Gauge,
  },
];

export function Warehousing() {
  return (
    <div className="wh-page">
      <section className="wh-hero">
        <SvgImage className="wh-hero-bg" src="/brand/wh-hero-warehouse.webp" alt="" />
        <div className="wh-hero-overlay" />
        <div className="wh-container wh-hero-inner">
          <div className="wh-hero-copy">
            <SectionLabel>PRODUCTS · WAREHOUSING</SectionLabel>
            <h1>
              More than storage. <em>Built for what comes next.</em>
            </h1>
            <p className="wh-hero-lead">
              ShunLink warehousing solutions connect storage, inventory management and
              dispatch — so your products are ready when your business needs to move.
            </p>
            <Link href="/enquire" className="wh-btn-primary">
              Talk to ShunLink <MoveUpRight className="wh-icon-sm" aria-hidden="true" />
            </Link>
          </div>
          <ul className="wh-hero-trust">
            <li>
              <span className="wh-trust-icon" aria-hidden="true">
                <Shield className="wh-icon-sm" />
              </span>
              Safe &amp; Secure Storage
            </li>
            <li>
              <span className="wh-trust-icon" aria-hidden="true">
                <BarChart3 className="wh-icon-sm" />
              </span>
              Efficient Operations
            </li>
            <li>
              <span className="wh-trust-icon" aria-hidden="true">
                <Eye className="wh-icon-sm" />
              </span>
              Stock Visibility
            </li>
            <li>
              <span className="wh-trust-icon" aria-hidden="true">
                <Clock className="wh-icon-sm" />
              </span>
              24x7 Support
            </li>
          </ul>
        </div>
      </section>

      <section className="wh-more">
        <div className="wh-container wh-more-grid">
          <div className="wh-more-copy">
            <SectionLabel>MORE THAN STORAGE</SectionLabel>
            <h2>Your inventory doesn&apos;t stop moving inside a warehouse.</h2>
            <p>
              From receiving and verification to storage, order processing and dispatch —
              warehousing is an active part of your supply chain. ShunLink helps you align
              each step with the way your business operates.
            </p>
          </div>
          <div className="wh-more-flow" aria-label="Warehouse process steps">
            {moreThanSteps.map((step, index) => (
              <div className="wh-more-step-wrap" key={step.title}>
                {index > 0 && (
                  <ArrowRight className="wh-more-arrow wh-icon-sm" aria-hidden="true" />
                )}
                <article className="wh-more-step">
                  <div className="wh-more-step-image">
                    <SvgImage src={step.image} alt={step.alt} />
                  </div>
                  <strong>{step.title}</strong>
                  <span>{step.subtitle}</span>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wh-flow">
        <SvgImage className="wh-flow-bg" src="/brand/wh-flow-bg.webp" alt="" />
        <div className="wh-flow-overlay" />
        <div className="wh-container">
          <div className="wh-flow-header">
            <div>
              <SectionLabel>THE WAREHOUSE FLOW</SectionLabel>
              <h2>
                From inbound to <em>outbound.</em>
              </h2>
              <p>
                A connected flow from receiving through storage, fulfillment and dispatch —
                designed to keep inventory accurate and movement predictable.
              </p>
            </div>
            <p className="wh-flow-aside">
              A streamlined flow designed to keep your inventory moving efficiently,
              whenever and wherever needed.
            </p>
          </div>
          <div className="wh-flow-steps" aria-label="Inbound to outbound flow">
            {flowSteps.map((step, index) => (
              <div className="wh-flow-step-wrap" key={step.title}>
                {index > 0 && <span className="wh-flow-line" aria-hidden="true" />}
                <div className="wh-flow-step">
                  <span className="wh-flow-num">{step.num}</span>
                  <span className="wh-flow-circle">
                    <step.Icon className="wh-icon" aria-hidden="true" />
                  </span>
                  <strong>{step.title}</strong>
                  <small>{step.subtitle}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wh-capabilities">
        <SvgImage
          className="wh-capabilities-bg"
          src="/brand/wh-capabilities-bg.webp"
          alt=""
        />
        <div className="wh-container">
          <div className="wh-capabilities-head">
            <SectionLabel>OUR WAREHOUSING CAPABILITIES</SectionLabel>
            <h2>A complete range of warehousing solutions.</h2>
          </div>
          <div className="wh-cap-cards">
            <article className="wh-cap-card">
              <span className="wh-cap-icon wh-cap-icon--store">
                <Warehouse className="wh-icon" aria-hidden="true" />
              </span>
              <h3>Store</h3>
              <span className="wh-cap-rule" />
              <ul>
                {storeItems.map(item => (
                  <li key={item}>
                    <ArrowRight className="wh-icon-sm" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article className="wh-cap-card">
              <span className="wh-cap-icon wh-cap-icon--fulfill">
                <Package className="wh-icon" aria-hidden="true" />
              </span>
              <h3>Fulfill</h3>
              <span className="wh-cap-rule" />
              <ul>
                {fulfillItems.map(item => (
                  <li key={item}>
                    <ArrowRight className="wh-icon-sm" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article className="wh-cap-card">
              <span className="wh-cap-icon wh-cap-icon--move">
                <Truck className="wh-icon" aria-hidden="true" />
              </span>
              <h3>Move</h3>
              <span className="wh-cap-rule" />
              <ul>
                {moveItems.map(item => (
                  <li key={item}>
                    <ArrowRight className="wh-icon-sm" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="wh-reliability">
        <div className="wh-container wh-reliability-grid">
          <div>
            <SectionLabel>BUILT FOR RELIABILITY</SectionLabel>
            <h2>
              Your products. <em>Our priority.</em>
            </h2>
            <p>
              Warehousing is built on discipline — safe handling, secure environments,
              accurate records and responsive operations when timelines matter.
            </p>
          </div>
          <div className="wh-reliability-pillars">
            {reliabilityPillars.map(pillar => (
              <div className="wh-reliability-item" key={pillar.title}>
                <span className="wh-reliability-icon">
                  <pillar.Icon className="wh-icon-xl" style={{ width: '40px', height: '40px', marginTop: '10px' }} aria-hidden="true" />
                </span>
                <strong style={{ fontSize: '13px', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>{pillar.title}</strong>
                <span style={{ fontSize: '10px', lineHeight: '1.45', color: 'rgba(255, 255, 255, 0.55)' }}>{pillar.subtitle}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wh-ready">
        <div className="wh-container wh-ready-grid">
          <div>
            <SectionLabel>WHENEVER YOUR BUSINESS NEEDS IT</SectionLabel>
            <h2>
              Ready when your business needs to <em>move.</em>
            </h2>
            <p>
              Whether you plan regular distribution or face an urgent requirement, ShunLink
              warehousing support is structured around how and when you need inventory to
              flow.
            </p>
          </div>
          <div className="wh-ready-cards">
            <article className="wh-ready-card">
              <span className="wh-ready-card-icon">
                <Calendar className="wh-icon" aria-hidden="true" />
              </span>
              <div className="wh-ready-card-copy">
                <strong>Planned Distribution</strong>
                <p>Support for your regular and long-term needs</p>
              </div>
              <SvgImage
                className="wh-ready-card-image"
                src="/brand/wh-card-planned.webp"
                alt=""
              />
            </article>
            <article className="wh-ready-card">
              <span className="wh-ready-card-icon">
                <Clock className="wh-icon" aria-hidden="true" />
              </span>
              <div className="wh-ready-card-copy">
                <strong>Urgent Requirement</strong>
                <p>Ready to support when you need it</p>
              </div>
              <SvgImage
                className="wh-ready-card-image"
                src="/brand/wh-card-urgent.webp"
                alt=""
              />
            </article>
          </div>
        </div>
      </section>

      <section className="wh-cta" id="enquire">
        <SvgImage className="wh-cta-bg" src="/brand/wh-cta-center.webp" alt="" />
        <div className="wh-cta-overlay" />
        <div className="wh-container wh-cta-inner">
          <h2>Need space to move your inventory?</h2>
          <p>Tell us what you need to store, manage or move.</p>
          <Link href="/enquire" className="wh-btn-primary">
            Talk to ShunLink <MoveUpRight className="wh-icon-sm" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
