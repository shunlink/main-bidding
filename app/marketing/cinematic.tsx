"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow, Eyebrow } from "./chrome";
import { HeroCarousel } from "./hero-carousel";
import { MarketingLink as Link } from "./link";
import { MissionAccessibleIcon, MissionFlexIcon, MissionTransparentIcon } from "./icons/mission-pillar-icons";
import { MissionEcosystemHub } from "./mission-ecosystem-hub";
import { useMarketingMotion } from "./motion";
import "./cinematic.css";
import "./home-sections.css";

/*
 * Previous cinematic hero (animated landscape + moving truck, local day/night).
 * To restore: uncomment this block, add to imports above:
 *   import { useSyncExternalStore } from "react";
 *   import { MovingTruck } from "./moving-truck";
 * then comment out the new CinematicHero export and swap the export name below.
 *
 * function isLocalNight() {
 *   const hour = new Date().getHours();
 *   return hour < 6 || hour >= 18;
 * }
 *
 * function subscribeLocalTime(callback: () => void) {
 *   const interval = window.setInterval(callback, 60_000);
 *   return () => window.clearInterval(interval);
 * }
 *
 * function useLocalNight() {
 *   return useSyncExternalStore(subscribeLocalTime, isLocalNight, () => false);
 * }
 *
 * function Landscape() {
 *   return <div className="sl-landscape" aria-hidden="true">
 *     <div className="sl-sun" /><div className="sl-sun-rings" />
 *     <div className="sl-mountain-track">{[0, 1].map(copy => <svg key={copy} viewBox="0 0 1200 250" preserveAspectRatio="none"><path d="M0 180 110 115 200 160 360 70 440 130 560 100 660 170 810 35 960 123 1030 90 1200 180V250H0Z" fill="currentColor" /><path d="m660 170 150-135 48 56-43-16-26 29-13-6Z" fill="#ffdebe" opacity=".1" /></svg>)}</div>
 *     <div className="sl-city-track">{[0, 1].map(copy => <svg key={copy} viewBox="0 0 1600 240" preserveAspectRatio="none"><g fill="currentColor"><path d="M0 200h90v-50h42v50h65v-95h34v-20h30v20h28v95h36v-140h65v140h22v-80h38v80h120v-25l100-60 170 50v35h60v-70h65v70h70v-40h40v40h70v-90h70v90h90v-150h46v-25h8v25h36v150h54v-100h70v100h76v-35h70v35h50v40H0Z" /><path d="M610 200v-42h195v42" /></g><g stroke="#ffc55f" strokeWidth="2" opacity=".5">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${621+i*20} 171v24`} />)}<path d="M336 72h42m-42 14h42m-42 14h42m-42 14h42M1190 62v125m13-125v125m13-125v125" /></g></svg>)}</div>
 *     <div className="sl-road"><div className="sl-road-edge" /><div className="sl-road-dashes" /><div className="sl-road-near" /></div>
 *     <div className="sl-roadside-track">{[0, 1, 2, 3].map(index => <span key={index}><i /><b /></span>)}</div>
 *   </div>;
 * }
 *
 * export function CinematicHero() {
 *   const night = useLocalNight();
 *   return <section className="sl-cinema-hero sl-motion-scene" data-time={night ? "night" : "dawn"} aria-label="SHUN LINK freight in motion">
 *     <div className="sl-cinema-stage">
 *       <Landscape />
 *       <div className="sl-container sl-cinema-copy"><h1>Linking freight.<br />Moving<br /><em>possibilities.</em></h1></div>
 *       <div className="sl-truck-stage" aria-hidden="true"><div className="sl-truck-travel"><MovingTruck /></div><div className="sl-headlight-beam" /></div>
 *     </div>
 *   </section>;
 * }
 */

const heroFeatures = [
  { label: "Higher Utilization", icon: "utilization" },
  { label: "Real-time Visibility", icon: "visibility" },
  { label: "Reliable Execution", icon: "execution" },
  { label: "Stronger Communities", icon: "communities" },
  { label: "Zero Return Miles", icon:"parcel" }
] as const;

const trackStages = [
  { title: "Load Matched", detail: "Demand meets capacity", icon: "matched" },
  { title: "In Transit", detail: "Live tracking", icon: "transit" },
  { title: "ETA", detail: "On time", icon: "eta" },
  { title: "Delivered", detail: "Success", icon: "delivered" },
] as const;




function HeroFeatureIcon({ kind }: { kind: (typeof heroFeatures)[number]["icon"] }) {
  if (kind === "utilization") {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8h6v13H4V8Zm10 0h6v13h-6V8ZM7 3h3v4H7V3Zm7 0h3v4h-3V3Z" stroke="currentColor" strokeWidth="1.5" /></svg>;
  }
  if (kind === "visibility") {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s7-4.5 7-10a7 7 0 1 0-14 0c0 5.5 7 10 7 10Z" stroke="currentColor" strokeWidth="1.5" /><circle cx="12" cy="11" r="2.5" stroke="currentColor" strokeWidth="1.5" /></svg>;
  }
  if (kind === "execution") {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16v12H4V7Z" stroke="currentColor" strokeWidth="1.5" /><path d="M8 7V5h8v2M12 11v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
  }
  if (kind === "parcel"){
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M13 20s4-3.8 4-8.5a4 4 0 1 0-8 0C9 16.2 13 20 13 20Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        
        <circle
          cx="13"
          cy="11.5"
          r="1.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
    
        <path
          d="M8 6H4M4 6l2-2M4 6l2 2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
    
        <circle
          cx="19"
          cy="5"
          r="2.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    );
  }
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="17" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" /><path d="M14.5 20c.4-2.2 2-3.5 4-3.5s3.6 1.3 4 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
}

function TrackStageIcon({ kind }: { kind: (typeof trackStages)[number]["icon"] }) {
  if (kind === "matched") {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  }
  if (kind === "transit") {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" /><circle cx="12" cy="12" r="2.5" fill="currentColor" /><path d="M12 4v2M12 18v2M4 12h2M18 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
  }
  if (kind === "eta") {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" /></svg>;
  }
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 10 11 13l5-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 3 4 6v6c0 5 3.5 8.5 8 9 3.5-.5 8-4 8-9V6l-8-3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>;
}

export function CinematicHero() {
  return <section className="sl-cinema-hero sl-motion-scene" aria-label="ShunLink logistics intelligence">
    <div className="sl-cinema-stage">
      <HeroCarousel />
      <ol className="sl-cinema-track" aria-label="Shipment journey milestones">
        {trackStages.map(stage => <li key={stage.title}>
          <span className="sl-cinema-track-icon"><TrackStageIcon kind={stage.icon} /></span>
          <span className="sl-cinema-track-copy"><strong>{stage.title}</strong><small>{stage.detail}</small></span>
        </li>)}
      </ol>
      <ul className="sl-cinema-features" aria-label="Platform outcomes">
        {heroFeatures.map(feature => <li key={feature.label}><span className="sl-cinema-feature-icon"><HeroFeatureIcon kind={feature.icon} /></span>{feature.label}</li>)}
      </ul>
      <p className="sl-cinema-vertical-copy" aria-hidden="true"><span>EVERY</span><span>MOVE</span><span>CONNECTED</span></p>
      <p className="sl-cinema-footnote">A more connected India.</p>
    </div>
  </section>;
}

const stages = [
  { label: "Connect", heading: "The right load.\nThe right link.", body: "It starts with your requirement. We bring the load, the lane and the right transport partner into one conversation.", note: "DEMAND → CAPACITY", cta: "Explore full truckload", href: "/products/full-truckload" },
  { label: "Move", heading: "Every mile.\nA connected story.", body: "Vehicle placement, trip milestones and operational follow-up. Bring the people and details behind the movement together.", note: "PLACEMENT → EXECUTION", cta: "Explore transport technology", href: "/solutions/salt" },
  { label: "Complete", heading: "The last mile.\nNot the last detail.", body: "Keep proof of delivery, trip documents and commercial follow-through connected to the movement they belong to.", note: "DELIVERY → DOCUMENTATION", cta: "Explore Warehousing", href: "/products/warehousing" },
];

const JOURNEY_ROUTE = "M115 335 235 393 386 320 294 273 520 166 604 207";
const PARCEL_JOURNEY_MS = 4_800;
const INTERMEDIATE_POINT = { x: 386, y: 320 };
const PARCEL_CENTER = { x: 28, y: 29 };

type FlowParcel = { id: number; progress: number; spawnedFollower: boolean };

function measureIntermediateProgress(path: SVGPathElement) {
  const total = path.getTotalLength();
  if (!total) return 0.52;
  let bestLen = 0;
  let bestDist = Infinity;
  for (let i = 0; i <= 300; i++) {
    const len = (i / 300) * total;
    const pt = path.getPointAtLength(len);
    const dist = (pt.x - INTERMEDIATE_POINT.x) ** 2 + (pt.y - INTERMEDIATE_POINT.y) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      bestLen = len;
    }
  }
  return bestLen / total;
}

function pointAtProgress(path: SVGPathElement, progress: number) {
  const total = path.getTotalLength();
  const clamped = Math.max(0, Math.min(progress, 1));
  const length = clamped * total;
  const point = path.getPointAtLength(length);
  return { x: point.x, y: point.y };
}

function JourneyMapParcel({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g className="sl-map-flow-parcel" transform={`translate(${x} ${y})`} opacity={opacity} aria-hidden="true">
      <g transform={`translate(${-PARCEL_CENTER.x} ${-PARCEL_CENTER.y})`}>
        <path d="m0 15 28-14 28 14-28 14Z" fill="#fff5dd" />
        <path d="M0 15v27l28 14V29Z" fill="#edaa58" />
        <path d="m28 29 28-14v27L28 56Z" fill="#ffd33d" />
        <path d="m14 8 28 14v14" stroke="#65603e" strokeWidth="4" />
      </g>
    </g>
  );
}

function useParcelFlow(active: boolean, intermediateProgress: number) {
  const [parcels, setParcels] = useState<FlowParcel[]>([{ id: 0, progress: 0, spawnedFollower: false }]);
  const nextId = useRef(1);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let lastTime = performance.now();

    function tick(now: number) {
      const delta = Math.min(now - lastTime, 48) / PARCEL_JOURNEY_MS;
      lastTime = now;

      setParcels(previous => {
        let next = previous
          .map(parcel => ({ ...parcel, progress: parcel.progress + delta }))
          .filter(parcel => parcel.progress < 1.04);

        if (next.length === 0) {
          next = [{ id: nextId.current++, progress: 0, spawnedFollower: false }];
        }

        const updated: FlowParcel[] = [];
        for (const parcel of next) {
          if (parcel.progress >= intermediateProgress && !parcel.spawnedFollower) {
            updated.push({ ...parcel, spawnedFollower: true });
            updated.push({ id: nextId.current++, progress: 0, spawnedFollower: false });
          } else {
            updated.push(parcel);
          }
        }
        return updated;
      });

      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, intermediateProgress]);

  return parcels;
}

function JourneyMap({ step }: { step: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement | null>(null);
  const [routeReady, setRouteReady] = useState(false);
  const [intermediateProgress, setIntermediateProgress] = useState(0.52);
  const [inView, setInView] = useState(true);
  const { paused, reduced } = useMarketingMotion();
  const parcels = useParcelFlow(!paused && !reduced && inView, intermediateProgress);

  useEffect(() => {
    const path = routeRef.current;
    if (!path) return;
    const measure = () => setIntermediateProgress(measureIntermediateProgress(path));
    measure();
    const svg = path.ownerSVGElement;
    if (!svg || !("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [routeReady]);
  useEffect(() => {
    const element = wrapRef.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.08, rootMargin: "80px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const route = routeRef.current;
  return <div className="sl-journey-map-wrap" ref={wrapRef}>
    <div className="sl-journey-map" data-step={step} aria-label={`Illustrative shipment journey: ${stages[step].label}`} role="img">
      <div className="sl-map-grid" aria-hidden="true" />
      <div className="sl-map-vignette" aria-hidden="true" />
      <span className="sl-map-compass" aria-hidden="true">N<br />↑</span>
      <svg className="sl-map-art" viewBox="0 0 700 560" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="sl-map-route-glow" x1="115" y1="335" x2="604" y2="207" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff6c8" /><stop offset=".45" stopColor="#ffd33d" /><stop offset="1" stopColor="#ffb300" />
          </linearGradient>
          <filter id="sl-map-parcel-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g className="sl-map-terrain" stroke="#545044" strokeWidth="1"><path d="m-50 120 750 365M-50 210 750 365M-50 300 750 365M-50 30 750 365M90-50-300 600M270-50-300 600M450-50-300 600M630-50-300 600M810-50-300 600" /></g>
        <g className="sl-map-terrain" fill="#252821" stroke="#404137"><path d="m80 100 115-54 70 35-115 58Z" /><path d="m310 435 80-40 92 47-80 38ZM425 115l75-35 100 46-75 38ZM180 235l80-40 120 57-85 41Z" /></g>
        <path className="sl-journey-route-bed" d={JOURNEY_ROUTE} stroke="#353c30" strokeWidth="34" strokeLinejoin="round" />
        <path className="sl-journey-route-progress" pathLength="1" d={JOURNEY_ROUTE} stroke="url(#sl-map-route-glow)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path
          ref={element => {
            routeRef.current = element;
            if (element && !routeReady) setRouteReady(true);
          }}
          className="sl-journey-route"
          pathLength="1"
          d={JOURNEY_ROUTE}
          stroke="#ffe89a"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeDasharray=".04 .06"
        />
        <g className="sl-map-scenery" transform="translate(67 204)"><path d="m0 36 85-42 74 37-84 42Z" fill="#ffe7a2" /><path d="M0 36v79l75 38V73Z" fill="#dba83c" /><path d="m75 73 84-42v81l-84 41Z" fill="#ffd33d" /><path d="m14 63 42 20v46l-42-20Z" fill="#393d32" /><path d="m94 80 47-23v47l-47 23Z" fill="#817442" /></g>
        <g className="sl-map-scenery" transform="translate(493 60)"><path d="m0 44 67-32 82 41-67 33Z" fill="#fff5df" /><path d="M0 44v62l82 41V86Z" fill="#d1cab9" /><path d="m82 86 67-33v63l-67 31Z" fill="#faf5e7" /><path d="m12 68 52 26v32l-52-26Z" fill="#393d32" /></g>
        <g className="sl-map-waypoint" data-active={step >= 0} transform="translate(115 335)"><circle r="5" fill="#ffd33d" /><circle className="sl-map-waypoint-ring" r="14" stroke="#ffd33d" /></g>
        <g className="sl-map-waypoint" data-active={step >= 1} transform="translate(386 320)"><circle r="4.5" fill="#ffd33d" /><circle className="sl-map-waypoint-ring" r="12" stroke="#ffd33d" /></g>
        <g className="sl-map-waypoint" data-active={step >= 2} transform="translate(604 207)"><circle r="5" fill="#ffd33d" /><circle className="sl-map-waypoint-ring" r="14" stroke="#ffd33d" /></g>
        <circle className="sl-map-pulse" cx="115" cy="335" r="20" stroke="#ffd33d" fill="none" />
        <circle cx="115" cy="335" r="6" fill="#ffd33d" className="sl-map-pin" />
        <circle className="sl-map-pulse sl-map-pulse-end" cx="604" cy="207" r="20" stroke="#ffd33d" fill="none" />
        <circle cx="604" cy="207" r="6" fill="#ffd33d" className="sl-map-pin" />
        <g className="sl-map-flow-parcels" filter="url(#sl-map-parcel-glow)">
          {route && parcels.map(parcel => {
            const { x, y } = pointAtProgress(route, parcel.progress);
            const opacity = parcel.progress >= 0.96 ? Math.max(0, 1 - (parcel.progress - 0.96) / 0.06) : 1;
            return <JourneyMapParcel key={parcel.id} x={x} y={y} opacity={opacity} />;
          })}
        </g>
      </svg>
      <div className="sl-map-label sl-map-label-origin"><i />ORIGIN <strong>Demand, connected.</strong></div>
      <div className="sl-map-label sl-map-label-destination"><i />DESTINATION <strong>A move, completed.</strong></div>
      <div className="sl-map-caption"><span>THE CONNECTED JOURNEY</span><b>0{step + 1} / {stages[step].label.toUpperCase()}</b></div>
      <small>Illustrative workflow, not a live shipment</small>
    </div>
  </div>;
}

export function MissionStatement() {
  return <section className="sl-mission-platform sl-motion-scene" id="mission" aria-labelledby="mission-heading">
    <div className="sl-container sl-mission-platform-layout" data-reveal>
      <div className="sl-mission-platform-lead">
        <Eyebrow>OUR MISSION</Eyebrow>
        <h2 id="mission-heading">Keeping Commerce <em>In Motion.</em></h2>
        <p>Our mission is to keep things moving within the supply chain space by providing flexibility, transparency and accessibility to a platform that can be understood and used at the grassroots level.</p>
        <Link className="sl-button sl-button-black" href="/company/about">Learn More About Us <Arrow /></Link>
        <ul className="sl-mission-pillars" aria-label="Mission pillars">
          <li><MissionFlexIcon /><span><strong>Flexible</strong>For Every Business</span></li>
          <li><MissionTransparentIcon /><span><strong>Transparent</strong>At Every Step</span></li>
          <li><MissionAccessibleIcon /><span><strong>Accessible</strong>For Every Stakeholder</span></li>
        </ul>
      </div>
      <MissionEcosystemHub />
      <aside className="sl-mission-platform-aside">
        <h3>Integrating All Stakeholders On One <em>Unified Platform.</em></h3>
        <p>As India&apos;s first AI-powered 4PL marketplace, ShunLink brings demand, capacity, execution and enablement into one intelligent logistics ecosystem for fleet operators and drivers.</p>
        <p>We are committed to transforming the fragmented trucking ecosystem by maximizing fleet utilization, empowering drivers with growth opportunities, and providing enterprises with reliable, compliant, and efficient logistics solutions.</p>
        <p className="sl-mission-platform-tagline">People + Technology + Opportunity = A Stronger India</p>
      </aside>
    </div>
  </section>;
}

export function ShipmentJourney() {
  const [step, setStep] = useState(0);
  const stage = stages[step];
  function select(index: number) { setStep(index); document.getElementById(`journey-tab-${index}`)?.focus(); }
  return <section className="sl-journey sl-motion-scene" id="journey"><div className="sl-container sl-journey-grid">
    <div className="sl-journey-copy" data-reveal><Eyebrow>A SHIPMENT. A STORY. A STRONGER LINK.</Eyebrow><h2>From the first call<br />to the <em>final mile.</em></h2><div className="sl-journey-tabs" role="tablist" aria-label="Explore the shipment journey">{stages.map((item, index) => <button key={item.label} id={`journey-tab-${index}`} role="tab" aria-selected={step === index} aria-controls="journey-panel" tabIndex={step === index ? 0 : -1} onClick={() => setStep(index)} onKeyDown={event => { if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) { event.preventDefault(); select(event.key === "Home" ? 0 : event.key === "End" ? 2 : (index + (event.key === "ArrowRight" ? 1 : 2)) % 3); } }}><span>0{index+1}</span>{item.label}</button>)}</div><div className="sl-journey-panel" id="journey-panel" role="tabpanel" aria-labelledby={`journey-tab-${step}`} key={step}><small>{stage.note}</small><h3>{stage.heading.split("\n").map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</h3><p>{stage.body}</p><Link className="sl-text-link" href={stage.href}>{stage.cta}<Arrow diagonal /></Link></div></div>
    <JourneyMap step={step} />
  </div></section>;
}
