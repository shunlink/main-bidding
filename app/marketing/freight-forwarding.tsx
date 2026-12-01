"use client";

import {
  ArrowRight,
  Building2,
  Clock,
  Coins,
  Container,
  FileText,
  Globe,
  MapPin,
  MoveUpRight,
  Network,
  Plane,
  Ship,
  Shield,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { publicBrand } from "./brand";
import { BrandArtwork } from "./brand-artwork";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import "./freight-forwarding.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="ff-section-label">
      <span className="ff-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const processSteps = [
  {
    title: "Documentation",
    image: "/brand/ff-process-documentation.webp",
    alt: "International shipping documentation",
    Icon: FileText,
  },
  {
    title: "Customs Coordination",
    image: "/brand/ff-process-customs.webp",
    alt: "Customs coordination at port",
    Icon: Shield,
  },
  {
    title: "Cargo Planning",
    image: "/brand/ff-process-cargo-planning.webp",
    alt: "Container terminal cargo planning",
    Icon: Network,
  },
  {
    title: "Shipment Execution",
    image: "/brand/ff-process-execution.webp",
    alt: "Forklift executing shipment movement",
    Icon: Container,
  },
];

const moveItems = [
  "Ocean Freight (FCL & LCL)",
  "Air Freight Services",
  "Project Cargo and Specialized Freight Handling",
];

const manageItems = [
  "Customs Clearance Coordination",
  "Import & Export Documentation Support",
  "Cargo Consolidation and Deconsolidation",
];

const completeItems = [
  "Door-to-Door Logistics Solutions",
  "Warehousing and Distribution Support",
  "Shipment Tracking and Visibility",
];

const networkBrandHeight =
  (publicBrand.height / publicBrand.width) * 108;

const journeyBrandWidth = 72;
const journeyBrandHeight =
  (publicBrand.height / publicBrand.width) * journeyBrandWidth;

const networkPartners = [
  {
    key: "customs",
    label: "Customs House Agents",
    Icon: Building2,
    spoke: "M 118 52 Q 168 72 200 118",
  },
  {
    key: "shipping",
    label: "Shipping Lines",
    Icon: Ship,
    spoke: "M 118 198 Q 168 178 200 142",
  },
  {
    key: "airlines",
    label: "Airlines",
    Icon: Plane,
    spoke: "M 282 52 Q 232 72 200 118",
  },
  {
    key: "logistics",
    label: "Logistics Partners",
    Icon: Truck,
    spoke: "M 282 198 Q 232 178 200 142",
  },
] as const;

export function FreightForwarding() {
  return (
    <div className="ff-page">
      <section className="ff-hero">
        <SvgImage className="ff-hero-bg" src="/brand/ff-hero-port.webp" alt="" />
        <div className="ff-hero-overlay" />
        <div className="ff-container ff-hero-inner">
          <div>
            <SectionLabel>PRODUCTS · FREIGHT FORWARDING</SectionLabel>
            <h1>
              Moving cargo. <em>Managing complexity.</em>
            </h1>
            <p className="ff-hero-lead">
              ShunLink connects businesses with trusted logistics partners to move
              domestic and international cargo efficiently, compliantly and
              cost-effectively.
            </p>
            <Link href="/enquire" className="ff-btn-outline">
              Talk to ShunLink <MoveUpRight className="ff-icon-sm" aria-hidden="true" />
            </Link>
            <ul className="ff-hero-trust">
              <li>
                <span className="ff-trust-icon" aria-hidden="true">
                  <Globe className="ff-icon-sm" />
                </span>
                Global Connections
              </li>
              <li>
                <span className="ff-trust-icon" aria-hidden="true">
                  <FileText className="ff-icon-sm" />
                </span>
                Compliant Movement
              </li>
              <li>
                <span className="ff-trust-icon" aria-hidden="true">
                  <Network className="ff-icon-sm" />
                </span>
                Trusted Partners
              </li>
              <li>
                <span className="ff-trust-icon" aria-hidden="true">
                  <ShieldCheck className="ff-icon-sm" />
                </span>
                End-to-End Coordination
              </li>
            </ul>
          </div>
          <div className="ff-hero-sidecaps" aria-hidden="true">
            <span>Borders</span>
            <span>Create Routes</span>
            <span>We Keep</span>
            <span>Business Moving</span>
          </div>
        </div>
      </section>

      <section className="ff-network">
        <div className="ff-container ff-network-grid">
          <div className="ff-network-copy">
            <SectionLabel>THE FORWARDING NETWORK</SectionLabel>
            <h2>
              One shipment. <em>Many moving parts.</em>
            </h2>
            <p>
              ShunLink works with a trusted network of Customs House Agents (CHAs),
              shipping lines, airlines and logistics partners to ensure your cargo moves
              smoothly across global supply chains.
            </p>
          </div>
          <div className="ff-network-visual" aria-label="Forwarding partner network">
            <div className="ff-network-diagram">
              <svg
                className="ff-network-spokes"
                viewBox="0 0 400 250"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
              >
                {networkPartners.map(partner => (
                  <path
                    key={partner.key}
                    d={partner.spoke}
                    className="ff-network-spoke"
                  />
                ))}
              </svg>
              <div className="ff-network-stage">
                {networkPartners.map(partner => (
                  <article
                    key={partner.key}
                    className={`ff-network-node ff-network-node--${partner.key}`}
                  >
                    <span className="ff-network-node-icon">
                      <partner.Icon className="ff-icon-sm" aria-hidden="true" />
                    </span>
                    <strong>{partner.label}</strong>
                  </article>
                ))}
                <div className="ff-network-hub">
                  <BrandArtwork
                    className="ff-network-brand"
                    width={108}
                    height={networkBrandHeight}
                  />
                </div>
              </div>
            </div>
            <div className="ff-network-outcome">
              <ArrowRight className="ff-network-arrow ff-icon" aria-hidden="true" />
              <div className="ff-network-outcome-card">
                <Container className="ff-icon ff-network-outcome-icon" aria-hidden="true" />
                Coordinated Cargo Movement
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ff-prepared">
        <div className="ff-container">
          <div className="ff-prepared-header">
            <div>
              <SectionLabel>PREPARED FOR THE NEXT MOVE</SectionLabel>
              <h2>
                Every shipment starts with <em>getting the details right.</em>
              </h2>
            </div>
            <p>
              Documentation, customs coordination and cargo planning — aligned before
              your shipment moves so timelines and compliance stay on track.
            </p>
          </div>
          <div className="ff-process-row" aria-label="Forwarding process">
            {processSteps.map((step, index) => (
              <div className="ff-process-wrap" key={step.title}>
                {index > 0 && (
                  <ArrowRight className="ff-process-arrow ff-icon-sm" aria-hidden="true" />
                )}
                <article className="ff-process-card">
                  <div className="ff-process-image">
                    <SvgImage src={step.image} alt={step.alt} />
                  </div>
                  <div className="ff-process-label">
                    <step.Icon className="ff-icon-sm" aria-hidden="true" />
                    {step.title}
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ff-capabilities">
        <SvgImage
          className="ff-capabilities-bg"
          src="/brand/ff-capabilities-map-bg.webp"
          alt=""
        />
        <div className="ff-container ff-capabilities-grid">
          <div className="ff-capabilities-copy">
            <SectionLabel>OUR CAPABILITIES</SectionLabel>
            <h2>A complete range of freight forwarding services.</h2>
            <p>
              From ocean and air movement to customs support and door-to-door
              coordination — structured services for domestic and international cargo.
            </p>
          </div>
          <div className="ff-cap-columns">
            <div className="ff-cap-col">
              <h3>
                <Ship className="ff-icon-sm" aria-hidden="true" />
                MOVE
              </h3>
              <ul>
                {moveItems.map(item => (
                  <li key={item}>
                    <ArrowRight className="ff-icon-sm" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ff-cap-col">
              <h3>
                <FileText className="ff-icon-sm" aria-hidden="true" />
                MANAGE
              </h3>
              <ul>
                {manageItems.map(item => (
                  <li key={item}>
                    <ArrowRight className="ff-icon-sm" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ff-cap-col">
              <h3>
                <Container className="ff-icon-sm" aria-hidden="true" />
                COMPLETE
              </h3>
              <ul>
                {completeItems.map(item => (
                  <li key={item}>
                    <ArrowRight className="ff-icon-sm" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="ff-origin">
        <SvgImage className="ff-origin-bg" src="/brand/ff-origin-destination.webp" alt="" />
        <div className="ff-origin-overlay" />
        <div className="ff-container ff-origin-inner">
          <div className="ff-origin-top">
            <SectionLabel>DOMESTIC TO INTERNATIONAL</SectionLabel>
            <h2 style={{ marginTop: "2rem" }}>
              From <em>origin</em> to <em>destination.</em>
            </h2>
            <p>
              We help businesses move cargo across domestic and international markets
              through a trusted partner network.
            </p>
            <Link href="/enquire" className="ff-btn-primary">
              Talk to ShunLink <MoveUpRight className="ff-icon-sm" aria-hidden="true" />
            </Link>
          </div>
          <p className="ff-origin-tagline" aria-hidden="true">
            Global Cargo. Connected Possibilities.
          </p>
          <div className="ff-journey-panel">
            <div className="ff-journey-bar" aria-label="Shipment journey">
              <div className="ff-journey-step">
                <MapPin className="ff-journey-icon" aria-hidden="true" />
                <span className="ff-journey-label">Origin</span>
              </div>
              <ArrowRight className="ff-journey-arrow ff-icon-md" aria-hidden="true" />
              <div className="ff-journey-hub">
                <BrandArtwork
                  className="ff-journey-brand"
                  width={journeyBrandWidth}
                  height={journeyBrandHeight}
                />
                <span className="ff-journey-label">Coordination &amp; Planning</span>
              </div>
              <ArrowRight className="ff-journey-arrow ff-icon-md" aria-hidden="true" />
              <div className="ff-journey-step">
                <FileText className="ff-journey-icon" aria-hidden="true" />
                <span className="ff-journey-label">Customs</span>
              </div>
              <ArrowRight className="ff-journey-arrow ff-icon-md" aria-hidden="true" />
              <div className="ff-journey-step">
                <span className="ff-journey-icon-row" aria-hidden="true">
                  <Ship className="ff-journey-icon ff-journey-icon" />
                  <span className="ff-journey-icon-divider" />
                  <Plane className="ff-journey-icon ff-journey-icon" />
                </span>
                <span className="ff-journey-label">Ocean / Air</span>
              </div>
              <ArrowRight className="ff-journey-arrow ff-icon-md" aria-hidden="true" />
              <div className="ff-journey-step">
                <MapPin className="ff-journey-icon" aria-hidden="true" />
                <span className="ff-journey-label">Destination</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ff-realwork">
        <div className="ff-container ff-realwork-grid">
          <div className="ff-realwork-visual">
            <SvgImage src="/brand/ff-real-work-port.webp" alt="" />
            <h2>Freight forwarding is more than moving cargo.</h2>
          </div>
          <div className="ff-realwork-copy">
            <SectionLabel >THE REAL WORK BEHIND THE SHIPMENT</SectionLabel>
            <p style={{ marginTop: "1rem" }}>
              Behind every container and airway bill is coordination — timelines,
              documentation, compliance and commercial clarity. ShunLink helps businesses
              navigate that complexity with a connected forwarding approach.
            </p>
            <div className="ff-realwork-icons">
              <div className="ff-realwork-icon">
                <span>
                  <Clock className="ff-icon-sm" />
                </span>
                TIMELINES
              </div>
              <div className="ff-realwork-icon">
                <span>
                  <FileText className="ff-icon-sm" />
                </span>
                DOCUMENTATION
              </div>
              <div className="ff-realwork-icon">
                <span>
                  <Shield className="ff-icon-sm" />
                </span>
                COMPLIANCE
              </div>
              <div className="ff-realwork-icon">
                <span>
                  <Coins className="ff-icon-sm" />
                </span>
                COSTS
              </div>
            </div>
            <p className="ff-realwork-note">
              A solution-oriented approach to forwarding — built for businesses that need
              clarity as much as capacity.
            </p>
          </div>
        </div>
      </section>

      <section className="ff-cta" id="enquire">
        <div className="ff-cta-left">
          <h2>Have cargo to move?</h2>
          <p>
            Tell us what you&apos;re moving, where it needs to go and when. Our team will
            help you find the right forwarding solution.
          </p>
          <Link href="/enquire" className="ff-btn-primary">
            Talk to ShunLink <MoveUpRight className="ff-icon-sm" aria-hidden="true" />
          </Link>
        </div>
        <div className="ff-cta-right">
          <SvgImage className="ff-cta-bg" src="/brand/ff-cta-ship-aerial.webp" alt="" />
          <p className="ff-cta-script ff-script">
            Connecting Markets
            <br />
            Moving Possibilities
          </p>
        </div>
      </section>
    </div>
  );
}
