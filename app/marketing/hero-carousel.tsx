"use client";

import { ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { Arrow, Eyebrow } from "./chrome";
import { BIDDING_REGISTER_CLIENT, BIDDING_REGISTER_VENDOR } from "./bidding-links";
import { MarketingLink as Link } from "./link";
import { useMarketingMotion } from "./motion";

const ROTATE_MS = 5_500;

type HeroSlide = {
  id: string;
  image: string;
  imagePosition?: string;
  eyebrow: string;
  title: ReactNode;
  description: string;
};

const heroSlides: HeroSlide[] = [
  {
    id: "marketplace",
    image: "/brand/shunlink-hero-cinematic.webp",
    imagePosition: "62% center",
    eyebrow: "INDIA'S FIRST AI-POWERED 4PL MARKETPLACE",
    title: <>The Intelligence Behind <em>Every Move.</em></>,
    description:
      "Connecting businesses, transporters, fleet operators and drivers through one intelligent logistics ecosystem.",
  },
  {
    id: "client",
    image: "/brand/customer-auth-warehouse.webp",
    imagePosition: "center",
    eyebrow: "FOR SHIPPERS & ENTERPRISES",
    title: <>Publish Loads to <em>Verified Carriers.</em></>,
    description:
      "Post requirements to ShunLink's bidding marketplace, compare landed quotes, and award with confidence.",
  },
  {
    id: "vendor",
    image: "/brand/transporter-hero.webp",
    imagePosition: "center",
    eyebrow: "FOR TRANSPORT PARTNERS",
    title: <>Win Loads. <em>Grow Your Fleet.</em></>,
    description:
      "Get matched to verified freight, quote your own price, and negotiate directly with enterprise shippers.",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const { paused, reduced } = useMarketingMotion();
  const [interactionPaused, setInteractionPaused] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const slide = heroSlides[active];
  const count = heroSlides.length;

  const [autoplayEpoch, setAutoplayEpoch] = useState(0);

  const goTo = useCallback((index: number) => {
    setActive(((index % count) + count) % count);
  }, [count]);

  const goToWithAutoplayReset = useCallback(
    (index: number) => {
      setAutoplayEpoch(epoch => epoch + 1);
      goTo(index);
    },
    [goTo],
  );

  useEffect(() => {
    if (reduced || paused || interactionPaused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(prev => (prev + 1) % count);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [autoplayEpoch, count, interactionPaused, paused, reduced]);

  return (
    <div
      ref={carouselRef}
      className="sl-cinema-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="ShunLink logistics highlights"
    >
      <div className="sl-cinema-carousel-media" aria-hidden="true">
        {heroSlides.map((item, index) => (
          <img
            key={item.id}
            className={`sl-cinema-bg sl-cinema-slide${index === active ? " is-active" : ""}`}
            src={item.image}
            width={1920}
            height={1080}
            alt=""
            decoding="async"
            fetchPriority={index === 0 ? "high" : "low"}
            loading={index === 0 ? "eager" : "lazy"}
            style={item.imagePosition ? { objectPosition: item.imagePosition } : undefined}
          />
        ))}
      </div>
      <div className="sl-cinema-scrim" aria-hidden="true" />
      <div className="sl-container sl-cinema-shell">
        <div className="sl-cinema-copy">
          <div className="sl-cinema-slide-copy" aria-live={reduced ? "off" : "polite"} aria-atomic="true">
            <Eyebrow>{slide.eyebrow}</Eyebrow>
            <h1 id={labelId}>{slide.title}</h1>
            <p>{slide.description}</p>
          </div>
          <div className="sl-cinema-register">
            <Link className="sl-button sl-button-yellow" href={BIDDING_REGISTER_CLIENT}>
              Register as a Client <Arrow />
            </Link>
            <Link className="sl-button sl-cinema-button-partner" href={BIDDING_REGISTER_VENDOR}>
              Register as a Transport Partner <Arrow />
            </Link>
          </div>
          <div className="sl-cinema-actions">
            <Link className="sl-button sl-cinema-button-ghost" href="/enquire">
              Start Shipping <Arrow />
            </Link>
            <Link className="sl-button sl-cinema-button-ghost" href="/company/about">
              Explore ShunLink
            </Link>
          </div>
          <div
            className="sl-cinema-carousel-footer"
            onMouseEnter={() => setInteractionPaused(true)}
            onMouseLeave={() => setInteractionPaused(false)}
            onFocusCapture={() => setInteractionPaused(true)}
            onBlurCapture={event => {
              const footer = event.currentTarget;
              if (!footer.contains(event.relatedTarget as Node | null)) {
                setInteractionPaused(false);
              }
            }}
          >
            <div className="sl-cinema-carousel-dots" role="tablist" aria-label="Hero slides">
              {heroSlides.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  className="sl-cinema-carousel-dot"
                  aria-selected={index === active}
                  aria-controls={labelId}
                  aria-label={`${item.eyebrow} (slide ${index + 1} of ${count})`}
                  onClick={() => goToWithAutoplayReset(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
