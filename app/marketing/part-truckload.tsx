"use client";

import {
  ArrowRight,
  Box,
  Brain,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  MapPin,
  MoveUpRight,
  Network,
  Share2,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { BrandArtwork } from "./brand-artwork";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import "./part-truckload.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="ptl-section-label">
      <span className="ptl-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const featureCards = [
  {
    title: "Pay for the Space You Use",
    description: "Move your freight without committing to an entire vehicle.",
    tone: "amber" as const,
    Icon: Box,
  },
  {
    title: "Intelligent Consolidation",
    description: "Shipments from multiple customers are combined for efficient movement.",
    tone: "green" as const,
    Icon: Share2,
  },
  {
    title: "Hub-to-Hub Connectivity",
    description: "Connect consignments through a technology-enabled network.",
    tone: "purple" as const,
    Icon: Truck,
  },
];

const steps = [
  {
    num: "01",
    title: "Book Your Shipment",
    description: "Share your origin, destination and shipment requirement.",
    Icon: FileText,
  },
  {
    num: "02",
    title: "Consolidate Intelligently",
    description: "ShunLink plans and combines compatible shipments.",
    Icon: Network,
  },
  {
    num: "03",
    title: "Move Through the Network",
    description: "Scheduled pickups and hub-to-hub transportation.",
    Icon: Truck,
  },
  {
    num: "04",
    title: "Track & Complete",
    description: "Real-time tracking, digital documentation and shipment visibility.",
    Icon: CheckCircle2,
  },
];

const advantageCards = [
  {
    title: "AI-driven Planning",
    description: "Smarter consolidation and lane planning for every movement.",
    tone: "purple" as const,
    Icon: Brain,
  },
  {
    title: "Route Optimization",
    description: "Efficient paths across the hub network.",
    tone: "green" as const,
    Icon: MapPin,
  },
  {
    title: "Scheduled Pickups",
    description: "Predictable collection windows for your operations.",
    tone: "orange" as const,
    Icon: Calendar,
  },
  {
    title: "Hub-to-Hub Connectivity",
    description: "Seamless handovers between consolidation points.",
    tone: "blue" as const,
    Icon: Network,
  },
  {
    title: "Real-time Tracking",
    description: "Live status from pickup through delivery.",
    tone: "indigo" as const,
    Icon: Eye,
  },
  {
    title: "Digital Documentation",
    description: "Records and proofs in one connected workflow.",
    tone: "teal" as const,
    Icon: FileText,
  },
];

const businessCards = [
  {
    title: "SMEs",
    description: "Move smaller consignments without the cost of a full truck.",
    image: "/brand/ptl-business-smes.webp",
    alt: "Small business worker holding a shipping box in a warehouse",
  },
  {
    title: "E-commerce",
    description: "Support regular movement of orders across locations.",
    image: "/brand/ptl-business-ecommerce.webp",
    alt: "Associate scanning packages at an e-commerce fulfillment station",
  },
  {
    title: "Distributors",
    description: "Connect inventory across markets with shared capacity.",
    image: "/brand/ptl-business-distributors.webp",
    alt: "Distributor walking through warehouse shelving",
  },
  {
    title: "Manufacturers",
    description: "Bridge production and distribution with flexible part-load movement.",
    image: "/brand/ptl-business-manufacturers.webp",
    alt: "Manufacturing professionals reviewing shipment details",
  },
  {
    title: "Enterprises",
    description: "Reliable shared networks that scale with your growth.",
    image: "/brand/ptl-business-enterprises.webp",
    alt: "Enterprise logistics manager with tablet in a large warehouse",
  },
];

export function PartTruckload() {
  return (
    <div className="ptl-page">
      <section className="ptl-hero">
        <SvgImage className="ptl-hero-bg" src="/brand/ptl-hero-warehouse.webp" alt="" />
        <div className="ptl-hero-overlay" />
        <div className="ptl-container ptl-hero-inner">
          <div>
            <SectionLabel>PRODUCTS · PART TRUCKLOAD (PTL)</SectionLabel>
            <h1>
              The space you need. The network you can <em>trust.</em>
            </h1>
            <p className="ptl-hero-lead">
              ShunLink PTL connects businesses to shared freight capacity through intelligent
              consolidation, helping you move smaller consignments efficiently without paying for
              an entire truck.
            </p>
            <Link href="/enquire" className="ptl-btn-outline">
              Talk to ShunLink <MoveUpRight className="ptl-icon-sm" aria-hidden="true" />
            </Link>
            <ul className="ptl-hero-trust">
              <li>
                <span className="ptl-trust-icon" aria-hidden="true">
                  <Box className="ptl-icon" />
                </span>
                Shared Capacity
              </li>
              <li>
                <span className="ptl-trust-icon" aria-hidden="true">
                  <Network className="ptl-icon" />
                </span>
                Pan-India Network
              </li>
              <li>
                <span className="ptl-trust-icon" aria-hidden="true">
                  <ShieldCheck className="ptl-icon" />
                </span>
                Reliable Delivery
              </li>
            </ul>
          </div>
          <div className="ptl-hero-aside">
            <p className="ptl-hero-display ptl-serif-display">
              Smaller Shipments
              <br />
              Bigger Possibilities
            </p>
            <div className="ptl-hero-sidecaps" aria-hidden="true">
              <span>More Businesses</span>
              <span>Shared Roads</span>
              <span>A Stronger India</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ptl-what">
        <div className="ptl-container ptl-what-grid">
          <div className="ptl-what-copy">
            <SectionLabel>WHAT IS SHUNLINK PTL?</SectionLabel>
            <h2>
              Shared capacity. <em>Smarter movement.</em>
            </h2>
            <p>
              Part Truckload is built for shipments that do not need a full vehicle. ShunLink
              consolidates compatible freight across a connected hub network so you pay for the
              space you use — with the reliability of a technology-enabled logistics partner.
            </p>
          </div>
          <div className="ptl-feature-cards">
            {featureCards.map(card => (
              <article className="ptl-feature-card" key={card.title}>
                <div className={`ptl-feature-icon ptl-feature-icon-${card.tone}`} aria-hidden="true">
                  <card.Icon className="ptl-icon" />
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ptl-how">
        <SvgImage className="ptl-how-bg" src="/brand/ptl-hero-warehouse.webp" alt="" />
        <div className="ptl-how-overlay" />
        <div className="ptl-container">
          <div className="ptl-how-header">
            <div>
              <SectionLabel>HOW IT WORKS</SectionLabel>
              <h2>
                From shipment to <em>destination.</em>
              </h2>
            </div>
            <p className="ptl-how-note">
              Powered by technology. Built for real businesses.
            </p>
          </div>
          <div className="ptl-steps" aria-label="PTL process">
            {steps.map((step, index) => (
              <div className="ptl-step-wrap" key={step.num}>
                {index > 0 && (
                  <span className="ptl-step-arrow" aria-hidden="true">
                    <ArrowRight className="ptl-icon" />
                  </span>
                )}
                <article className="ptl-step">
                  <div className="ptl-step-icon">
                    <step.Icon className="ptl-icon" />
                  </div>
                  <span className="ptl-step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ptl-advantage">
        <div className="ptl-container">
          <div className="ptl-section-header">
            <div>
              <SectionLabel>THE PTL ADVANTAGE</SectionLabel>
              <h2>
                Everything you need to <em>move with confidence.</em>
              </h2>
            </div>
            <p>
              AI-driven planning, route optimization and partner networks — designed to help you
              move part-load freight with clarity, speed and control.
            </p>
          </div>
          <div className="ptl-advantage-grid">
            {advantageCards.map(card => (
              <article className="ptl-advantage-card" key={card.title}>
                <div
                  className={`ptl-advantage-icon ptl-advantage-icon-tone-${card.tone}`}
                  aria-hidden="true"
                >
                  <card.Icon className="ptl-icon" />
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ptl-businesses">
        <div className="ptl-container">
          <div className="ptl-section-header">
            <div>
              <SectionLabel>BUILT FOR DIFFERENT BUSINESSES</SectionLabel>
              <h2>
                One PTL network. <em>Built for different businesses.</em>
              </h2>
            </div>
            <p>
              ShunLink PTL is ideal for a wide range of businesses looking to move smaller
              consignments without compromising on speed, reliability or service quality.
            </p>
          </div>
          <div className="ptl-business-grid">
            {businessCards.map(item => (
              <article className="ptl-business-card" key={item.title}>
                <div className="ptl-business-image">
                  <SvgImage src={item.image} alt={item.alt} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ptl-cta" id="enquire">
        <div className="ptl-cta-left">
          <SectionLabel>READY TO MOVE?</SectionLabel>
          <h2>Have a shipment to move?</h2>
          <p>
            Tell us what you&apos;re moving, where it needs to go and when. Our team will help you
            find the right solution.
          </p>
          <Link href="/enquire" className="ptl-btn-primary">
            Talk to ShunLink <MoveUpRight className="ptl-icon-sm" aria-hidden="true" />
          </Link>
        </div>
        <div className="ptl-cta-diagonal" aria-hidden="true">
          <div className="ptl-cta-watermark">
            <span>Good</span>
            <span>Logistics</span>
            <span>Builds</span>
            <span>Better</span>
            <span>Businesses</span>
          </div>
        </div>
        <div className="ptl-cta-right">
          <SvgImage className="ptl-cta-bg" src="/brand/ptl-cta-truck-sunset.webp" alt="" />
          <div className="ptl-cta-truck-brand" aria-hidden="true">
            <BrandArtwork className="ptl-cta-brand-mark" />
          </div>
          <p className="ptl-cta-script ptl-script">
            Moving
            <br />
            Business
            <br />
            Forward
            <br />
            Together
          </p>
        </div>
      </section>
    </div>
  );
}
