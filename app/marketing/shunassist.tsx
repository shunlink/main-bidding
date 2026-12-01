"use client";

import {
  Armchair,
  BedDouble,
  Coffee,
  Fuel,
  MapPin,
  MoveUpRight,
  ParkingCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Truck,
  Users,
  UtensilsCrossed,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";
import { MarketingLink as Link } from "./link";
import "./shunassist.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="sa-section-label">
      <span className="sa-accent-dot" />
      <span>{children}</span>
    </div>
  );
}

const findCards = [
  {
    title: "Dhabas & Restaurants",
    text: "Find nearby food outlets and restaurants.",
    tone: "orange",
    Icon: Coffee,
  },
  {
    title: "Rest Areas",
    text: "Locate rest areas and refreshment points.",
    tone: "red",
    Icon: Armchair,
  },
  {
    title: "Parking Bays",
    text: "Find secure parking and truck parking facilities.",
    tone: "blue",
    Icon: ParkingCircle,
  },
  {
    title: "Fuel Stations",
    text: "Discover fuel stations and service centers.",
    tone: "yellow",
    Icon: Fuel,
  },
  {
    title: "EV Charging",
    text: "Find EV charging stations and networks.",
    tone: "green",
    Icon: Zap,
  },
  {
    title: "Vehicle Assistance",
    text: "Get vehicle assistance and emergency support.",
    tone: "amber",
    Icon: Wrench,
  },
  {
    title: "Stay Options",
    text: "Find accommodation and stay options.",
    tone: "purple",
    Icon: BedDouble,
  },
  {
    title: "Travel Amenities",
    text: "Explore other essential amenities along your route.",
    tone: "teal",
    Icon: Star,
  },
];

const howSteps = [
  { num: "1", title: "Open ShunAssist", Icon: Smartphone, tone: "orange" },
  { num: "2", title: "Find what you need", Icon: UtensilsCrossed, tone: "amber" },
  { num: "3", title: "Choose a nearby place", Icon: MapPin, tone: "green" },
  { num: "4", title: "Continue your journey", Icon: Wifi, tone: "mint" },
];

const whoCards = [
  {
    title: "Drivers",
    text: "For everyday and long-distance journeys.",
    image: "/brand/sa-who-driver.webp",
    Icon: Truck,
  },
  {
    title: "Fleet Operators",
    text: "For journeys across the road network.",
    image: "/brand/sa-who-fleet.webp",
    Icon: Users,
  },
  {
    title: "Travellers",
    text: "For finding useful stops along the way.",
    image: "/brand/sa-who-travellers.webp",
    Icon: MapPin,
  },
  {
    title: "Tourists",
    text: "For discovering essential facilities while travelling.",
    image: "/brand/sa-who-tourists.webp",
    Icon: Sparkles,
  },
];

export function ShunAssist() {
  return (
    <div className="sa-page">
      <section className="sa-hero">
        <img className="sa-hero-bg" src="/brand/sa-hero-highway.webp" alt="" />
        <div className="sa-hero-overlay" />
        <div className="sa-container sa-hero-copy">
          <div className="sa-hero-crumb">
            <span className="sa-accent-dot" />
            <span>SERVICES</span>
            <span className="sa-hero-crumb-sep" aria-hidden="true">
              ›
            </span>
            <span>SHUNASSIST</span>
          </div>
          <h1>
            Your Smart
            <br />
            Travel Companion
            <br />
            on Every Journey.
          </h1>
          <p className="sa-hero-lead">
            Find food, fuel, parking, stays, vehicle assistance and other essential services along
            your journey.
          </p>
          <Link href="/enquire" className="sa-btn-primary">
            Explore ShunAssist <MoveUpRight className="sa-icon-sm" aria-hidden="true" />
          </Link>
          <ul className="sa-hero-trust">
            <li>
              <span className="sa-hero-trust-icon">
                <ShieldCheck className="sa-icon-sm" aria-hidden="true" />
              </span>
              Safer Journeys
            </li>
            <li>
              <span className="sa-hero-trust-icon">
                <Coffee className="sa-icon-sm" aria-hidden="true" />
              </span>
              More Comfort
            </li>
            <li>
              <span className="sa-hero-trust-icon">
                <Wifi className="sa-icon-sm" aria-hidden="true" />
              </span>
              Smoother Travel
            </li>
          </ul>
        </div>
      </section>

      <section className="sa-find">
        <div className="sa-container">
          <div className="sa-find-head">
            <div>
              <SectionLabel>WHAT CAN SHUNASSIST HELP YOU FIND?</SectionLabel>
              <h2>
                Find what you need,
                <br />
                <em>right where you are.</em>
              </h2>
            </div>
            <p className="sa-find-intro">
              From food and fuel to parking, stays and emergency support, ShunAssist helps you find
              essential services nearby, making every journey safer, more comfortable, and more
              efficient.
            </p>
          </div>
          <div className="sa-find-grid">
            {findCards.map(card => (
              <article className={`sa-find-card sa-find-${card.tone}`} key={card.title}>
                <span className="sa-find-icon" aria-hidden="true">
                  <card.Icon />
                </span>
                <div>
                  <strong>{card.title}</strong>
                  <p>{card.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sa-how">
        <img className="sa-how-bg" src="/brand/sa-how-road.webp" alt="" />
        <div className="sa-how-overlay">
          <div className="sa-how-copy">
            <SectionLabel>HOW IT HELPS</SectionLabel>
            <h2>
              Your journey.
              <br />
              Your stops. <em>Easier.</em>
            </h2>
          </div>
          <p className="sa-how-intro">
            Open ShunAssist, find what you need, choose a nearby place, and continue your journey —
            simple as that.
          </p>
          <ol className="sa-how-steps">
            {howSteps.map(step => (
              <li className={`sa-how-step sa-how-${step.tone}`} key={step.num}>
                <span className="sa-how-icon">
                  <span className="sa-how-num">{step.num}</span>
                  <step.Icon aria-hidden="true" />
                </span>
                <strong>{step.title}</strong>
              </li>
            ))}
          </ol>
          <p className="sa-how-script sa-script" aria-hidden="true">
            Better Journeys
            <br />
            Ahead
          </p>
        </div>
      </section>

      <section className="sa-who">
        <div className="sa-container">
          <SectionLabel>BUILT FOR EVERY JOURNEY</SectionLabel>
          <h2>
            Wherever you’re going,
            <br />
            <em>ShunAssist can help.</em>
          </h2>
          <div className="sa-who-grid">
            {whoCards.map(card => (
              <article className="sa-who-card" key={card.title}>
                <img src={card.image} alt="" />
                <div className="sa-who-meta">
                  <span className="sa-who-icon" aria-hidden="true">
                    <card.Icon />
                  </span>
                  <div>
                    <strong>{card.title}</strong>
                    <p>{card.text}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sa-devices">
        <div className="sa-container sa-devices-grid">
          <div>
            <SectionLabel>ON YOUR PHONE OR THE WEB</SectionLabel>
            <h2>
              Use it <em>where you are.</em>
            </h2>
            <ul className="sa-device-list">
              <li>
                <span className="sa-device-icon" aria-hidden="true">
                  <Smartphone />
                </span>
                <div>
                  <strong>Mobile App</strong>
                  <p>Find nearby facilities while travelling.</p>
                </div>
              </li>
              <li>
                <span className="sa-device-icon" aria-hidden="true">
                  <Wifi />
                </span>
                <div>
                  <strong>Web Platform</strong>
                  <p>Plan and explore your journey from the web.</p>
                </div>
              </li>
            </ul>
          </div>
          <div className="sa-devices-visual">
            <img src="/brand/sa-devices.webp" alt="" />
            <p className="sa-devices-script sa-script" aria-hidden="true">
              Plan Find
              <br />
              Stop Move Ahead
            </p>
          </div>
        </div>
      </section>

      <section className="sa-benefits">
        <div className="sa-container">
          <SectionLabel>MORE THAN A LOCATION FINDER</SectionLabel>
          <h2>
            Helping every journey <em>feel easier.</em>
          </h2>
          <div className="sa-benefits-grid">
            <article className="sa-benefit sa-benefit-green">
              <span className="sa-benefit-icon" aria-hidden="true">
                <Sparkles />
              </span>
              <strong>Convenience</strong>
              <p>Find essential services nearby.</p>
            </article>
            <article className="sa-benefit sa-benefit-blue">
              <span className="sa-benefit-icon" aria-hidden="true">
                <ShieldCheck />
              </span>
              <strong>Safety</strong>
              <p>Access vehicle assistance and essential facilities.</p>
            </article>
            <article className="sa-benefit sa-benefit-navy">
              <span className="sa-benefit-icon" aria-hidden="true">
                <TrendingUp />
              </span>
              <strong>Productivity</strong>
              <p>Plan stops better and reduce travel uncertainty.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="sa-cta" id="enquire">
        <img className="sa-cta-bg" src="/brand/sa-cta-highway.webp" alt="" />
        <div className="sa-cta-shade" />
        <p className="sa-cta-script sa-script" aria-hidden="true">
          India
          <br />
          Keeps Moving
        </p>
        <div className="sa-container sa-cta-inner">
          <div>
            <h2>Going somewhere?</h2>
            <p>Let ShunAssist help you along the way.</p>
            <Link href="/enquire" className="sa-btn-primary">
              Explore ShunAssist <MoveUpRight className="sa-icon-sm" aria-hidden="true" />
            </Link>
          </div>
          <ul className="sa-cta-pills">
            <li>
              <MapPin className="sa-icon-sm" aria-hidden="true" /> Find Nearby
            </li>
            <li>
              <ShieldCheck className="sa-icon-sm" aria-hidden="true" /> Travel Safer
            </li>
            <li>
              <Truck className="sa-icon-sm" aria-hidden="true" /> Journey Better
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
