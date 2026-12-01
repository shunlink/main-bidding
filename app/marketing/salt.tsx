"use client";

import {
  ArrowRight,
  BarChart3,
  Boxes,
  Camera,
  ClipboardList,
  Eye,
  Link2,
  MapPin,
  MoveUpRight,
  Network,
  Package,
  ShoppingCart,
  SlidersHorizontal,
  Truck,
  Users,
  Warehouse,
  Workflow,
} from "lucide-react";
import { publicBrand } from "./brand";
import { BrandArtwork } from "./brand-artwork";
import { MarketingLink as Link } from "./link";
import { SaltGpsMapIndia } from "./salt-gps-map";
import { SvgImage } from "./svg-image";
import "./salt.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="salt-section-label">
      <span className="salt-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const hubBrandWidth = 148;
const hubBrandHeight = (publicBrand.height / publicBrand.width) * hubBrandWidth;

/** Merge-line anchors (viewBox width 560) — align with stakeholder card centers. */
const ecoStakeholderAnchors = [56, 154, 280, 406, 504];

const stakeholders = [
  { label: "Customers", Icon: Users },
  { label: "Transporters", Icon: Truck },
  { label: "Fleet Operators", Icon: Network },
  { label: "Warehouses", Icon: Warehouse },
  { label: "Other Stakeholders", Icon: Boxes },
];

const hubOutcomes = [
  { label: "Visibility", Icon: Eye },
  { label: "Control", Icon: SlidersHorizontal },
  { label: "Connected Operations", Icon: Workflow },
];

const serviceCards = [
  {
    title: "TMS",
    description: "Transportation management for planning, execution and trip visibility.",
    Icon: Truck,
    tone: "blue" as const,
  },
  {
    title: "WMS",
    description: "Warehouse management for inventory, storage and fulfillment workflows.",
    Icon: Warehouse,
    tone: "indigo" as const,
  },
  {
    title: "GPS Tracking",
    description: "Real-time location and route visibility across your fleet.",
    Icon: MapPin,
    tone: "green" as const,
  },
  {
    title: "VU360",
    description: "360° visibility unit for in-transit monitoring and assurance.",
    Icon: Camera,
    tone: "purple" as const,
  },
  {
    title: "Fulfilment & Checkout",
    description: "Order fulfillment, dispatch preparation and checkout flows.",
    Icon: Package,
    tone: "orange" as const,
  },
  {
    title: "Integration Services",
    description: "APIs and connectors to link SALT with your existing systems.",
    Icon: Link2,
    tone: "teal" as const,
  },
  {
    title: "Analytics & BI",
    description: "Dashboards and insights across transport, warehouse and fulfillment.",
    Icon: BarChart3,
    tone: "rose" as const,
  },
];

const workflowSteps = [
  { label: "Order", sub: "Demand", Icon: ClipboardList },
  { label: "TMS", sub: "Manage & plan", Icon: Truck },
  { label: "Transport", sub: "Move", Icon: Network },
  { label: "GPS & VU360", sub: "Monitor", Icon: MapPin },
  { label: "Warehouse", sub: "Store", Icon: Warehouse },
  { label: "Fulfillment", sub: "Process", Icon: Package },
  { label: "Analytics", sub: "Gain insights", Icon: BarChart3 },
];

const inboundSystems = ["ERP", "WMS", "GPS"];
const outboundSystems = ["Accounting", "E-commerce", "Third-party apps"];

/** Connector anchors for workflow diagram (viewBox 0 0 896 200). */
const workflowLinkCenters = [64, 192, 320, 448, 576, 704, 832];
const integrationAnchorX = 448;
const integrationAnchorY = 158;

export function Salt() {
  return (
    <div className="salt-page">
      <section className="salt-hero">
        <SvgImage className="salt-hero-bg" src="/brand/salt-hero-bg.webp" alt="" />
        <div className="salt-hero-overlay" />
        <p className="salt-hero-cap" aria-hidden="true">
          One platform. A stronger supply chain.
        </p>
        <div className="salt-container salt-hero-inner">
          <div className="salt-hero-copy">
            <SectionLabel>SERVICES · SALT</SectionLabel>
            <h1>
              <span className="salt-hero-mark">SALT</span>
              <span className="salt-hero-tagline">Software that connects logistics.</span>
            </h1>
            <p className="salt-hero-lead">
              SALT is ShunLink&apos;s technology platform — built to simplify logistics operations
              for customers, transporters, warehouses and partners through one connected stack.
            </p>
            <Link href="/enquire" className="salt-btn-primary">
              Talk to ShunLink <MoveUpRight className="salt-icon-sm" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="salt-what">
        <div className="salt-container salt-what-grid">
          <div>
            <SectionLabel>WHAT IS SALT?</SectionLabel>
            <h2>
              One platform. <em>Connected logistics operations.</em>
            </h2>
            <p>
              SALT brings transport, warehouse, visibility and fulfillment tools together — so
              stakeholders across your network work from shared data, clearer handovers and
              stronger operational control.
            </p>
          </div>
          <div className="salt-eco-flow" aria-label="SALT stakeholder ecosystem">
            <div className="salt-eco-stakeholder-row">
              {stakeholders.map((item, index) => (
                <span className="salt-eco-stakeholder-item" key={item.label}>
                  {index > 0 && (
                    <ArrowRight className="salt-eco-between-arrow salt-icon-sm" aria-hidden="true" />
                  )}
                  <article className="salt-eco-stakeholder-card">
                    <item.Icon className="salt-eco-card-icon" aria-hidden="true" />
                    <span>{item.label}</span>
                  </article>
                </span>
              ))}
            </div>
            <svg className="salt-eco-merge-svg" viewBox="0 0 560 104" aria-hidden="true">
              {ecoStakeholderAnchors.map(x => (
                <line
                  key={`drop-${x}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={48}
                  className="salt-eco-line"
                />
              ))}
              <line x1={ecoStakeholderAnchors[0]} y1={48} x2={ecoStakeholderAnchors[4]} y2={48} className="salt-eco-line" />
              <line x1={280} y1={48} x2={280} y2={104} className="salt-eco-line" />
              <polygon points="274,98 286,98 280,104" className="salt-eco-arrowhead" />
            </svg>
            <div className="salt-eco-brand-block">
              <BrandArtwork
                className="salt-eco-brand"
                width={hubBrandWidth}
                height={hubBrandHeight}
              />
            </div>
            <div className="salt-eco-spine" aria-hidden="true">
              <span className="salt-eco-spine-line" />
              <span className="salt-eco-spine-chevron" />
            </div>
            <div className="salt-eco-outcomes-bar">
              {hubOutcomes.map(item => (
                <div className="salt-eco-outcome" key={item.label}>
                  <span className="salt-eco-outcome-icon">
                    <item.Icon className="salt-icon" aria-hidden="true" />
                  </span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="salt-services">
        <SvgImage className="salt-services-bg" src="/brand/salt-services-bg.webp" alt="" />
        <div className="salt-container">
          <div className="salt-services-head">
            <h2>
              The tools <em>behind</em> better logistics operations.
            </h2>
            <p>
              A complete suite of digital tools to help you manage, monitor and grow your logistics
              operations — all on one platform.
            </p>
          </div>
          <div className="salt-services-grid">
            {serviceCards.map(card => (
              <div className="salt-service-card" key={card.title}>
                <span className={`salt-service-icon salt-service-icon--${card.tone}`}>
                  <card.Icon className="salt-icon" aria-hidden="true" />
                </span>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                {/* <ArrowRight className="salt-service-arrow salt-icon-sm" aria-hidden="true" /> */}
              </div>
            ))}
            <div className="salt-service-tile">
              <SvgImage src="/brand/salt-grid-tile.webp" alt="" />
              <p>Technology that keeps business moving.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="salt-workflow">
        <SvgImage className="salt-workflow-bg" src="/brand/salt-workflow-bg.webp" alt="" />
        <div className="salt-workflow-overlay" />
        <div className="salt-container">
          <div className="salt-workflow-head">
            <div>
              <SectionLabel>HOW SALT CONNECTS THE OPERATION</SectionLabel>
              <h2>
                From <em>operation</em> to <em>insight.</em>
              </h2>
            </div>
            <p className="salt-workflow-aside">
              SALT brings every part of your logistics operation together, giving you complete
              visibility and control across the supply chain.
            </p>
          </div>
          <div className="salt-workflow-diagram" aria-label="SALT operational workflow">
            <svg className="salt-workflow-svg" viewBox="0 0 896 200" aria-hidden="true">
              <defs>
                <marker
                  id="salt-flow-arrow"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" className="salt-workflow-marker" />
                </marker>
              </defs>
              {workflowLinkCenters.map(x => (
                <path
                  key={x}
                  d={`M ${x} 86 L ${x} 124 Q ${x} 138 ${integrationAnchorX} ${integrationAnchorY - 6}`}
                  className="salt-workflow-link"
                />
              ))}
              <path
                d={`M ${workflowLinkCenters[0]} 86 Q 120 150 360 ${integrationAnchorY}`}
                className="salt-workflow-link salt-workflow-link--emphasis"
                markerStart="url(#salt-flow-arrow)"
                markerEnd="url(#salt-flow-arrow)"
              />
              <path
                d={`M ${integrationAnchorX} ${integrationAnchorY - 8} L ${integrationAnchorX} 86`}
                className="salt-workflow-link salt-workflow-link--emphasis"
                markerStart="url(#salt-flow-arrow)"
                markerEnd="url(#salt-flow-arrow)"
              />
              <path
                d={`M ${workflowLinkCenters[6]} 86 Q 776 150 536 ${integrationAnchorY}`}
                className="salt-workflow-link salt-workflow-link--emphasis"
                markerStart="url(#salt-flow-arrow)"
                markerEnd="url(#salt-flow-arrow)"
              />
            </svg>
            <div className="salt-workflow-row">
              {workflowSteps.map((step, index) => (
                <div className="salt-workflow-step-wrap" key={step.label}>
                  {index > 0 && (
                    <ArrowRight className="salt-workflow-arrow salt-icon-sm" aria-hidden="true" />
                  )}
                  <div className="salt-workflow-step">
                    <span className="salt-workflow-icon">
                      <step.Icon className="salt-icon-sm" aria-hidden="true" />
                    </span>
                    <strong>{step.label}</strong>
                    <small>{step.sub}</small>
                  </div>
                </div>
              ))}
            </div>
            <div className="salt-integration-band">
              <Link2 className="salt-icon-sm" aria-hidden="true" />
              <div>
                <span>Integration Services</span>
                <small>Connects with your existing systems</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="salt-visibility">
        <div className="salt-container">
          <div className="salt-visibility-head">
            <SectionLabel>VISIBILITY &amp; CONTROL</SectionLabel>
            <h2>Monitor movement. Trust what you see.</h2>
          </div>
          <div className="salt-visibility-grid">
            <article className="salt-vis-card">
              <div className="salt-vis-copy">
                <h3>GPS Tracking</h3>
                <p>Route optimization — faster, smarter routes with live fleet visibility.</p>
              </div>
              <SaltGpsMapIndia className="salt-vis-image" />
            </article>
            <article className="salt-vis-card">
              <div className="salt-vis-copy">
                <h3>VU360</h3>
                <p>Multi-angle in-transit visibility for high-value and sensitive cargo.</p>
              </div>
              <SvgImage
                className="salt-vis-image"
                src="/brand/salt-vu360-collage.webp"
                alt="VU360 camera views inside cargo area"
              />
            </article>
          </div>
        </div>
      </section>

      <section className="salt-connected">
        <SvgImage className="salt-connected-bg" src="/brand/salt-connected-bg.webp" alt="" />
      </section>

      <section className="salt-cta" id="enquire">
        <SvgImage className="salt-cta-bg" src="/brand/salt-cta-highway.webp" alt="" />
        <div className="salt-cta-overlay" />
        <div className="salt-container salt-cta-inner">
          <div className="salt-cta-left">
            <h2>Ready to simplify your logistics operations?</h2>
            <Link href="/enquire" className="salt-btn-primary">
              Talk to ShunLink <MoveUpRight className="salt-icon-sm" aria-hidden="true" />
            </Link>
          </div>
          <p className="salt-cta-right">Smarter operations. Stronger possibilities.</p>
        </div>
      </section>
    </div>
  );
}
