"use client";

import {
  ArrowRight,
  BarChart3,
  Clock,
  Headphones,
  MoveUpRight,
  Shield,
  Users,
} from "lucide-react";
import { MarketingLink as Link } from "./link";
import { SvgImage } from "./svg-image";
import { VasChallanIcon } from "./icons/vas-challan";
import { VasDeliveryTruckIcon } from "./icons/vas-delivery-truck";
import { VasFastagIcon } from "./icons/vas-fastag";
import { VasInsuranceIcon } from "./icons/vas-insurance";
import { VasLendingIcon } from "./icons/vas-lending";
import "./vas.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="vas-section-label">
      <span className="vas-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const serviceCards = [
  {
    title: "FASTag",
    description: "Hassle-free toll payments for uninterrupted journeys.",
    image: "/brand/vas-card-fastag.webp",
    href: "/enquire",
    Icon: VasFastagIcon,
  },
  {
    title: "Micro Lending",
    description: "Flexible financing solutions to grow your fleet and business.",
    image: "/brand/vas-card-lending.webp",
    href: "/enquire",
    Icon: VasLendingIcon,
  },
  {
    title: "Own a Truck",
    description: "Turn ambition into ownership with easy financing and support.",
    image: "/brand/vas-card-own-truck.webp",
    href: "/enquire",
    Icon: VasDeliveryTruckIcon,
  },
  {
    title: "Insurance",
    description: "Comprehensive protection for you, your vehicle and your business.",
    image: "/brand/vas-card-insurance.webp",
    href: "/enquire",
    Icon: VasInsuranceIcon,
  },
  {
    title: "Challan Settlement",
    description: "Simplified and quick e-challan resolution support.",
    image: "/brand/vas-card-challan.webp",
    href: "/enquire",
    Icon: VasChallanIcon,
  },
];

const whyItems = [
  {
    title: "Keep Moving",
    description: "Reduce delays from tolls, paperwork and compliance friction.",
    Icon: Clock,
  },
  {
    title: "Get Support",
    description: "Access financing, insurance and resolution when you need it.",
    Icon: Users,
  },
  {
    title: "Grow Forward",
    description: "Build toward ownership and a stronger logistics business.",
    Icon: BarChart3,
  },
];

const programSupports = [
  "Vehicle financing",
  "Entrepreneurship guidance",
  "Business opportunities",
  "Financial literacy",
];


export function VasCard({ index, title, description, image, href, Icon }: any) {
  return (
    <div className="vas-services-grid">
            {serviceCards.map(card => (
              <article className="vas-service-card" key={card.title}>
                <div className="vas-service-image">
                  <SvgImage src={card.image} alt="" />
                </div>
                <div className="vas-service-body">
                  <span className="vas-service-icon" aria-hidden="true">
                    <card.Icon />
                  </span>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <Link href={card.href} className="vas-service-link">
                    Know More <ArrowRight className="vas-icon-sm" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
  );
}

export function Vas() {
  return (
    <div className="vas-page">
      <section className="vas-hero">
        <div className="vas-hero-media" aria-hidden="true">
          <SvgImage className="vas-hero-bg" src="/brand/vas-hero-driver.webp" alt="" />
        </div>
        <div className="vas-hero-overlay" />
        <div className="vas-container vas-hero-inner">
          <div className="vas-hero-copy">
            <SectionLabel>SERVICES · VALUE ADDED SERVICES</SectionLabel>
            <h1>
              Value Added <em>Services</em>
            </h1>
            <p className="vas-hero-sub">Helping you keep moving.</p>
            <p className="vas-hero-lead">
              From toll payments and insurance to financing and challan support — services designed
              to keep transporters and fleet owners moving with less friction.
            </p>
            <Link href="/enquire" className="vas-btn-primary">
              Talk to ShunLink <MoveUpRight className="vas-icon-sm" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <ul className="vas-hero-trust">
          <li>
            <Clock className="vas-icon-sm" aria-hidden="true" />
            Less Delays
          </li>
          <li>
            <Users className="vas-icon-sm" aria-hidden="true" />
            More Support
          </li>
          <li>
            <BarChart3 className="vas-icon-sm" aria-hidden="true" />
            A Stronger Tomorrow
          </li>
        </ul>
      </section>

      <section className="vas-services">
        <div className="vas-container">
          <SectionLabel>OUR SERVICES</SectionLabel>
          <h2>
            Services that make the <em>journey easier.</em>
          </h2>
          <VasCard />
        </div>
      </section>

      <section className="vas-why">
        <div className="vas-container">
          <SectionLabel>WHY THESE SERVICES MATTER</SectionLabel>
          <h2>
            Because small things can <em>stop a journey.</em>
          </h2>
          <div className="vas-why-grid">
            {whyItems.map(item => (
              <div className="vas-why-item" key={item.title}>
                <span className="vas-why-icon">
                  <item.Icon className="vas-icon" aria-hidden="true" />
                </span>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="vas-program">
        <div className="vas-container vas-program-grid">
          <div>
            <SectionLabel>DRIVER-TO-OWNER PROGRAM</SectionLabel>
            <h2>
              Your journey can <em>go further.</em>
            </h2>
            <p>
              A structured pathway from driving today to owning tomorrow — with financing, guidance
              and support aligned to your ambitions on the road.
            </p>
            <Link href="/enquire" className="vas-btn-primary">
              Know More <MoveUpRight className="vas-icon-sm" aria-hidden="true" />
            </Link>
          </div>
          <div className="vas-program-flow" aria-label="Driver to owner pathway">
            <article className="vas-program-step">
              <SvgImage src="/brand/vas-driver-portrait.webp" alt="" />
              <strong>Driver</strong>
              <span>Today&apos;s hard work</span>
            </article>
            <ArrowRight className="vas-program-arrow vas-icon" aria-hidden="true" />
            <div className="vas-program-bridge">
              <ul>
                {programSupports.map(line => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <ArrowRight className="vas-program-arrow vas-icon" aria-hidden="true" />
            <article className="vas-program-step">
              <SvgImage src="/brand/vas-owner-portrait.webp" alt="" />
              <strong>Truck Owner</strong>
              <span>A brighter tomorrow</span>
            </article>
          </div>
        </div>
      </section>

      <section className="vas-india">
        <div className="vas-india-media" aria-hidden="true">
          <SvgImage className="vas-india-bg" src="/brand/vas-india-highway.webp" alt="" />
        </div>
        <div className="vas-india-overlay" />
        <div className="vas-container">
          <SectionLabel>KEEPING INDIA MOVING</SectionLabel>
          <h2>
            Keeping <em>India Moving.</em>
          </h2>
          <p>
            ShunLink builds an ecosystem where transporters, drivers and partners get the support
            they need — so freight keeps moving across the country with confidence.
          </p>
        </div>
      </section>

      <section className="vas-support" id="enquire">
        <div className="vas-container vas-support-inner">
          <h2>
            Need support for <em>your journey?</em>
          </h2>
          <Link href="/enquire" className="vas-btn-primary">
            Talk to ShunLink <MoveUpRight className="vas-icon-sm" aria-hidden="true" />
          </Link>
          <ul className="vas-support-pills">
            <li>
              <Headphones className="vas-icon-sm" aria-hidden="true" />
              Real People Real Support
            </li>
            <li>
              <Shield className="vas-icon-sm" aria-hidden="true" />
              Reliable Solutions
            </li>
            <li>
              <Users className="vas-icon-sm" aria-hidden="true" />
              For a Stronger Logistics Community
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
