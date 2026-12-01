"use client";

import {
  Building2,
  Clock,
  Eye,
  FileText,
  MapPin,
  MoveUpRight,
  Package,
  Plane,
  Search,
  ShieldCheck,
  Ship,
  Smartphone,
  Truck,
  UserCheck,
  Zap,
} from "lucide-react";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import "./digital-courier.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="dc-section-label">
      <span className="dc-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const howSteps = [
  { num: "01", title: "Verify", text: "Verify your identity as the shipper.", Icon: UserCheck },
  { num: "02", title: "Create Shipment", text: "Create your shipment from your mobile device.", Icon: FileText },
  { num: "03", title: "Ship", text: "We coordinate pickup and transportation.", Icon: Package },
  { num: "04", title: "Track & Deliver", text: "Track your shipment and receive it at the destination.", Icon: MapPin },
];

const shipModes = [
  { title: "Air", text: "For shipments that need air transportation.", image: "/brand/dc-mode-air.webp", Icon: Plane },
  { title: "Surface", text: "For shipments moving through surface transportation.", image: "/brand/dc-mode-surface.webp", Icon: Truck },
  { title: "Sea", text: "For shipments moving by sea.", image: "/brand/dc-mode-sea.webp", Icon: Ship },
];

const whyBlocks = [
  {
    title: "One-Tap Shipping",
    Icon: Smartphone,
    items: ["One-tap booking", "Instant shipment creation"],
  },
  {
    title: "Doorstep Convenience",
    Icon: Truck,
    items: ["Doorstep pickup", "Doorstep delivery"],
  },
  {
    title: "Complete Visibility",
    Icon: Eye,
    items: ["Real-time shipment tracking", "Shipment visibility"],
  },
  {
    title: "Simple & Secure",
    Icon: ShieldCheck,
    items: ["Secure and compliant shipping process", "No paperwork"],
  },
];

const whoCards = [
  {
    title: "Individuals",
    text: "Send parcels across cities with a simple digital experience.",
    Icon: UserCheck,
  },
  {
    title: "Businesses",
    text: "Manage recurring shipments with visibility and support.",
    Icon: Building2,
  },
];

export function DigitalCourier() {
  return (
    <div className="dc-page">
      <section className="dc-hero">
        <div className="dc-hero-media" aria-hidden="true">
          <img className="dc-hero-bg" src="/brand/dc-hero-phone.webp" alt="" />
        </div>
        <div className="dc-hero-overlay" />
        <div className="dc-container dc-hero-grid">
          <div className="dc-hero-copy">
            <div className="dc-hero-crumb">
              <span className="dc-accent-dot" />
              <span>SERVICES</span>
              <span className="dc-hero-crumb-sep" aria-hidden="true">›</span>
              <span>DIGITAL COURIER</span>
            </div>
            <h1>
              Ship Anything.
              <br />
              Anywhere. Anytime.
              <br />
              <em>With Just One Tap.</em>
            </h1>
            <p className="dc-hero-lead">
              Digital Courier by ShunLink is a smart, hassle-free shipping solution that allows
              individuals and businesses to send parcels effortlessly from their mobile devices.
            </p>
            <Link href="/enquire" className="dc-btn-primary dc-hero-cta">
              Ship With ShunLink <MoveUpRight className="dc-icon-sm" aria-hidden="true" />
            </Link>
            <ul className="dc-hero-trust">
              <li>
                <span className="dc-hero-trust-icon">
                  <Zap className="dc-icon-sm" aria-hidden="true" />
                </span>
                Fast
              </li>
              <li>
                <span className="dc-hero-trust-icon">
                  <Search className="dc-icon-sm" aria-hidden="true" />
                </span>
                Transparent
              </li>
              <li>
                <span className="dc-hero-trust-icon">
                  <ShieldCheck className="dc-icon-sm" aria-hidden="true" />
                </span>
                Reliable
              </li>
            </ul>
          </div>
        </div>
        <p className="dc-hero-script dc-script" aria-hidden="true">
          More Than Parcels
          <br />
          New Possibilities
        </p>
      </section>

      <section className="dc-how">
        <div className="dc-container">
          <SectionLabel>HOW DIGITAL COURIER WORKS</SectionLabel>
          <h2>Simple. Digital. <em>Convenient.</em></h2>
          <p className="dc-section-lead">
            A guided flow from verification to delivery — designed for speed and clarity on mobile.
          </p>
          <div className="dc-how-row">
            {howSteps.map((step, index) => (
              <div className="dc-how-wrap" key={step.title}>
                {index > 0 && <span className="dc-how-arrow" aria-hidden="true">→</span>}
                <article className="dc-how-card">
                  <span className="dc-how-num">{step.num}</span>
                  <span className="dc-how-icon">
                    <step.Icon className="dc-icon" aria-hidden="true" />
                  </span>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dc-modes">
        <div className="dc-container">
          <h2>Air. Surface. Or Sea. <em>You choose.</em></h2>
          <p className="dc-section-lead">
            Select the mode that fits your timeline and budget — coordinated through one digital
            experience.
          </p>
          <div className="dc-modes-grid">
            {shipModes.map(mode => (
              <article className="dc-mode-card" key={mode.title}>
                <SvgImage className="dc-mode-image" src={mode.image} alt="" />
                <div className="dc-mode-overlay">
                  <mode.Icon className="dc-icon" aria-hidden="true" />
                  <strong>{mode.title}</strong>
                  <p>{mode.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dc-why">
        <div className="dc-container">
          <h2>Everything you need to ship. <em>Nothing complicated.</em></h2>
          <div className="dc-why-grid">
            {whyBlocks.map(block => (
              <article className="dc-why-card" key={block.title}>
                <span className="dc-why-icon">
                  <block.Icon className="dc-icon" aria-hidden="true" />
                </span>
                <h3>{block.title}</h3>
                <ul>
                  {block.items.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dc-journey" aria-labelledby="dc-journey-heading">
        <img
          className="dc-journey-bg"
          src="/brand/dc-journey-section-bg.webp"
          alt=""
        />
        <div className="dc-journey-overlay">
          <div className="dc-journey-copy">
            <SectionLabel>FROM YOUR PHONE TO THE DESTINATION</SectionLabel>
            <h2 id="dc-journey-heading" className="dc-journey-title">
              You stay in control.
              <br />
              <em>We manage the journey.</em>
            </h2>
          </div>
          <p className="dc-journey-intro">
            From pickup coordination and transportation to tracking
            and delivery, ShunLink manages the entire process so you
            can focus on what matters most.
          </p>
          <p className="dc-journey-script dc-script">
            Your Parcel
            <br />
            Our Priority
          </p>
        </div>
      </section>

      <section className="dc-who">
        <div className="dc-container dc-who-grid">
          <div>
            <SectionLabel>WHO IS IT FOR?</SectionLabel>
            <h2>For individuals. For businesses.</h2>
            <div className="dc-who-cards">
              {whoCards.map(card => (
                <article className="dc-who-card" key={card.title}>
                  <card.Icon className="dc-icon" aria-hidden="true" />
                  <div>
                    <strong>{card.title}</strong>
                    <p>{card.text}</p>
                  </div>
                  <MoveUpRight className="dc-icon-sm" aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
          <div className="dc-who-visual">
            <SvgImage src="/brand/dc-delivery-courier.webp" alt="" />
            <p className="dc-who-script dc-script">Delivering A Closer Tomorrow</p>
          </div>
        </div>
      </section>

      <section className="dc-cta" id="enquire">
        <div className="dc-container dc-cta-inner">
          <div className="dc-cta-left">
            <h2>Ready to send?</h2>
            <p>Simple. Digital. Convenient.</p>
            <Link href="/enquire" className="dc-btn-primary">
              Ship With ShunLink <MoveUpRight className="dc-icon-sm" aria-hidden="true" />
            </Link>
          </div>
          <ul className="dc-cta-pills">
            <li><Smartphone className="dc-icon-sm" aria-hidden="true" /> On Your Phone</li>
            <li><Clock className="dc-icon-sm" aria-hidden="true" /> At Your Convenience</li>
            <li><Plane className="dc-icon-sm" aria-hidden="true" /> To Any Destination</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
