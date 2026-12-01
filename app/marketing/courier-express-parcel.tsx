"use client";

import {
  ArrowRight,
  Box,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  MapPin,
  MoveUpRight,
  Network,
  Package,
  Plane,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { BrandArtwork } from "./brand-artwork";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import { TrackingCardTimes } from "./tracking-card-times";
import "./courier-express-parcel.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="cep-section-label">
      <span className="cep-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const journeySteps = [
  {
    label: "PICK UP",
    description: "Parcel collected from your location.",
    image: "/brand/cep-journey-pickup.webp",
    alt: "Courier picking up a parcel",
    Icon: Package,
  },
  {
    label: "CONNECT",
    description: "Matched with the right delivery network.",
    image: "/brand/cep-journey-connect.webp",
    alt: "Parcels in a sorting hub",
    Icon: Network,
  },
  {
    label: "MOVE",
    description: "Your shipment in transit.",
    image: "/brand/cep-journey-move.webp",
    alt: "Delivery van on the road at sunset",
    Icon: Truck,
  },
  {
    label: "TRACK",
    description: "Real-time visibility at every step.",
    image: "/brand/cep-journey-track.webp",
    alt: "Smartphone showing parcel tracking",
    Icon: Eye,
  },
  {
    label: "DELIVER",
    description: "Secure delivery with proof of delivery.",
    image: "/brand/cep-journey-deliver.webp",
    alt: "Customer receiving a package",
    Icon: CheckCircle2,
  },
];

const categories = [
  {
    title: "Urgent Documents",
    image: "/brand/cep-category-documents.webp",
    alt: "Stack of document envelopes",
  },
  {
    title: "E-commerce Orders",
    image: "/brand/cep-category-ecommerce.webp",
    alt: "Single e-commerce parcel",
  },
  {
    title: "Business Shipments",
    image: "/brand/cep-category-business.webp",
    alt: "Stacked business shipping boxes",
  },
  {
    title: "High-Value Parcels",
    image: "/brand/cep-category-highvalue.webp",
    alt: "Protective crate for high-value goods",
  },
  {
    title: "Returns",
    image: "/brand/cep-category-returns.webp",
    alt: "Hands preparing a return shipment",
  },
];

export function CourierExpressParcel() {
  return (
    <div className="cep-page">
      <section className="cep-hero">
        <SvgImage className="cep-hero-bg" src="/brand/cep-hero-delivery.webp" alt="" />
        <div className="cep-hero-overlay" />
        <div className="cep-container cep-hero-inner">
          <div>
            <SectionLabel>PRODUCTS · COURIER EXPRESS PARCEL (CEP)</SectionLabel>
            <h1>
              Every parcel. <em>Right on time.</em>
            </h1>
            <p className="cep-hero-lead">
              ShunLink connects businesses and individuals with trusted express delivery
              networks, providing speed, visibility and reliable support from pickup to
              delivery.
            </p>
            <Link href="/enquire" className="cep-btn-outline">
              Talk to ShunLink <MoveUpRight className="cep-icon-sm" aria-hidden="true" />
            </Link>
            <ul className="cep-hero-trust">
              <li>
                <span className="cep-trust-icon" aria-hidden="true">
                  <Truck className="cep-icon-sm" />
                </span>
                Trusted Delivery Partners
              </li>
              <li>
                <span className="cep-trust-icon" aria-hidden="true">
                  <MapPin className="cep-icon-sm" />
                </span>
                Pan-India Coverage
              </li>
              <li>
                <span className="cep-trust-icon" aria-hidden="true">
                  <ShieldCheck className="cep-icon-sm" />
                </span>
                Safe &amp; Secure Deliveries
              </li>
            </ul>
          </div>
          <div className="cep-hero-aside">
            <p className="cep-hero-script cep-serif">
              Packages
              <br />
              People
              <br />
              Possibilities
            </p>
            <div className="cep-tracking-card">
              <div className="cep-tracking-status">
                <span /> In Transit
              </div>
              <div className="cep-tracking-id">SHL782309456</div>
              <div className="cep-tracking-route">Bengaluru → Delhi</div>
              <div className="cep-tracking-progress" aria-hidden="true" />
              <TrackingCardTimes startLabel="Picked Up" className="cep-tracking-times" />
              <Link href="/enquire" className="cep-tracking-link">
                Live Tracking <MoveUpRight className="cep-icon-sm" aria-hidden="true" />
              </Link>
            </div>
            <p className="cep-hero-sidecaps">
              A More Connected India Delivers Brighter Possibilities
            </p>
          </div>
        </div>
      </section>

      <section className="cep-connection">
        <div className="cep-container">
          <div className="cep-connection-header">
            <div>
              <SectionLabel>THE CONNECTION</SectionLabel>
              <h2>
                One connection. <em>From pickup to doorstep.</em>
              </h2>
            </div>
            <p>
              A seamless delivery network that connects your shipment with the right
              partners — so every parcel moves with clarity from origin to destination.
            </p>
          </div>
          <div className="cep-flow" aria-label="Delivery connection flow">
            <div className="cep-flow-node">
              <div className="cep-flow-circle cep-flow-tone-blue">
                <Users className="cep-icon" aria-hidden="true" />
              </div>
              <strong>You</strong>
              <small>Business / Individual</small>
            </div>
            <ArrowRight className="cep-flow-arrow cep-icon" aria-hidden="true" />
            <div className="cep-flow-node">
              <div className="cep-flow-circle cep-flow-circle-hub">
                <BrandArtwork className="cep-flow-brand" />
              </div>
              <strong>ShunLink</strong>
              <small>Connects you to trusted delivery networks</small>
            </div>
            <ArrowRight className="cep-flow-arrow cep-icon" aria-hidden="true" />
            <div className="cep-flow-node">
              <div className="cep-flow-circle cep-flow-tone-blue">
                <Truck className="cep-icon" aria-hidden="true" />
              </div>
              <strong>Delivery Network</strong>
              <small>Through our partner network</small>
            </div>
            <ArrowRight className="cep-flow-arrow cep-icon" aria-hidden="true" />
            <div className="cep-flow-node">
              <div className="cep-flow-circle cep-flow-tone-orange">
                <MapPin className="cep-icon" aria-hidden="true" />
              </div>
              <strong>Destination</strong>
              <small>Your parcel reaches safely</small>
            </div>
          </div>
        </div>
      </section>

      <section className="cep-journey">
        <div className="cep-container">
          <div className="cep-journey-header">
            <div>
              <SectionLabel>THE DELIVERY JOURNEY</SectionLabel>
              <h2>
                A simpler way to <em>move parcels.</em>
              </h2>
            </div>
            <p className="cep-journey-note">
              From pickup to delivery, we ensure your shipment is handled with
              responsiveness, visibility and care.
            </p>
          </div>
          <div className="cep-journey-grid">
            {journeySteps.map(step => (
              <article className="cep-journey-card" key={step.label}>
                <div className="cep-journey-image">
                  <SvgImage src={step.image} alt={step.alt} />
                </div>
                <div className="cep-journey-label">
                  <span>
                    <step.Icon className="cep-icon-sm" aria-hidden="true" />
                    {step.label}
                  </span>
                  <ArrowRight className="cep-icon-sm" aria-hidden="true" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cep-options">
        <div className="cep-container">
          <SectionLabel>CHOOSE HOW YOU SHIP</SectionLabel>
          <h2>Options for every need.</h2>
          <div className="cep-options-grid">
            <article className="cep-option-card">
              <div className="cep-option-icon cep-option-icon-purple">
                <Plane className="cep-icon" aria-hidden="true" />
              </div>
              <h3>Express</h3>
              <p>For urgent shipments.</p>
              <MoveUpRight className="cep-option-arrow cep-icon-sm" aria-hidden="true" />
            </article>
            <article className="cep-option-card">
              <div className="cep-option-icon cep-option-icon-amber">
                <MapPin className="cep-icon" aria-hidden="true" />
              </div>
              <h3>Priority</h3>
              <p>For shipments where speed matters.</p>
              <MoveUpRight className="cep-option-arrow cep-icon-sm" aria-hidden="true" />
            </article>
            <article className="cep-option-card">
              <div className="cep-option-icon cep-option-icon-green">
                <Box className="cep-icon" aria-hidden="true" />
              </div>
              <h3>Economy</h3>
              <p>For cost-conscious delivery.</p>
              <MoveUpRight className="cep-option-arrow cep-icon-sm" aria-hidden="true" />
            </article>
          </div>
        </div>
      </section>

      <section className="cep-categories">
        <div className="cep-container cep-categories-row">
          <div className="cep-categories-copy">
            <SectionLabel>ONE NETWORK. MANY SHIPMENTS</SectionLabel>
            <h2>
              From a document
              <br />
              to a <em>doorstep.</em>
            </h2>
          </div>
          <div className="cep-category-grid">
            {categories.map(item => (
              <div className="cep-category-item" key={item.title}>
                <div className="cep-category-image">
                  <SvgImage src={item.image} alt={item.alt} />
                </div>
                <span>{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cep-visibility">
        <div className="cep-container cep-visibility-grid">
          <div className="cep-visibility-copy">
            <SectionLabel>VISIBILITY THAT BUILDS TRUST</SectionLabel>
            <h2>Stay connected to every shipment.</h2>
            <p>
              Get real-time tracking and complete visibility throughout the delivery
              journey.
            </p>
            <Link href="/enquire" className="cep-btn-primary">
              Talk to ShunLink <MoveUpRight className="cep-icon-sm" aria-hidden="true" />
            </Link>
          </div>
          <div className="cep-visibility-stage" aria-hidden="true">
            <div className="cep-phone">
              <ul className="cep-phone-steps">
                <li className="is-done">
                  <Check className="cep-step-icon cep-icon-sm" />
                  Picked Up
                </li>
                <li className="is-done">
                  <Check className="cep-step-icon cep-icon-sm" />
                  In Transit
                </li>
                <li className="is-next">
                  <Circle className="cep-step-icon cep-icon-sm" />
                  Out for Delivery
                </li>
                <li>
                  <Circle className="cep-step-icon cep-icon-sm" />
                  Delivered
                </li>
              </ul>
            </div>
            <div className="cep-map">
              <div className="cep-map-grid" aria-hidden="true" />
              <svg className="cep-map-roads" viewBox="0 0 320 200" aria-hidden="true">
                <path
                  d="M0 120 Q80 120 160 120 T320 120"
                  fill="none"
                  stroke="#d1d5db"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <path
                  d="M160 0 L160 200"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M24 152 C72 68, 128 132, 196 88 S 280 44, 296 36"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="3"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                />
              </svg>
              <div className="cep-map-pin" aria-hidden="true">
                <MapPin className="cep-map-pin-icon" />
              </div>
              <div className="cep-map-vehicle" aria-hidden="true">
                <span className="cep-map-van">
                  <Truck className="cep-icon" strokeWidth={1.75} />
                </span>
                <span className="cep-map-parcel">
                  <Package className="cep-icon-sm" strokeWidth={1.75} />
                </span>
              </div>
              <p className="cep-map-bubble">On the way to a brighter tomorrow.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cep-promise" id="enquire">
        <div className="cep-promise-media">
          <SvgImage
            className="cep-promise-bg"
            src="/brand/cep-promise-box-outdoor.webp"
            alt=""
          />
          <div className="cep-promise-box-face">
            <BrandArtwork className="cep-promise-box-brand" />
            <p>
              More Than Deliveries
              <br />
              Stronger Connections
            </p>
          </div>
        </div>
        <div className="cep-promise-copy">
          <h2>
            Because every delivery
            <br />
            <em>represents a promise.</em>
          </h2>
          <p>
            From an urgent document to an e-commerce order, every shipment carries
            something important. ShunLink helps businesses stay connected, informed and
            responsive throughout the delivery journey.
          </p>
          <p className="cep-promise-script cep-script">
            Small Parcels
            <br />
            Bigger Possibilities
          </p>
        </div>
      </section>
    </div>
  );
}
