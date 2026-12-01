"use client";

import { MarketingLink as Link } from "./marketing/link";

import { useState } from "react";
import { Arrow, Eyebrow, FreightGraphic, MarketingShell } from "./marketing/chrome";
import { CinematicHero, MissionStatement, ShipmentJourney } from "./marketing/cinematic";
import { ValueAddedServices } from "./marketing/value-added-services";

const products = [
  { name: "Full Truckload", slug: "full-truckload", tag: "ONE TRUCK. YOUR ENTIRE LOAD.", description: "Dedicated capacity for your business. Connect your load with the right vehicle, a clear commercial agreement and coordinated execution.", features: ["Market vehicle sourcing", "Coordinated trip milestones", "Trip-linked documentation"], visual: "truck" },
  { name: "Part truckload", slug: "part-truckload", tag: "SMALLER LOAD. BIGGER POSSIBILITIES.", description: "Plan your smaller consignments around suitable consolidation and partner routes. Tell us your cargo size and destination to explore a fit.", features: ["Consignment-led planning", "Route and handling assessment", "Partner availability confirmed"], visual: "parcel" },
  { name: "Courier", slug: "courier", tag: "EVERY PACKAGE HAS A PURPOSE.", description: "Documents, samples and business packages deserve a clear plan. Discuss the right partner service for your shipment and delivery location.", features: ["Document and package enquiries", "Destination serviceability check", "Agreed delivery scope"], visual: "parcel" },
  { name: "Express parcel", slug: "express-parcel", tag: "FOR THE MOVES THAT CAN’T WAIT.", description: "Time-sensitive business parcels, planned around a confirmed route and service window. A practical conversation before a delivery commitment.", features: ["Priority requirements captured", "Cut-off and route assessment", "Confirmed transit expectations"], visual: "parcel" },
  { name: "Warehousing", slug: "warehousing", tag: "SPACE FOR WHAT COMES NEXT.", description: "Connect storage needs with your wider movement plan. Share your location, inventory and handling requirements for a tailored discussion.", features: ["Location and capacity assessment", "Inventory and handling scope", "Storage-to-dispatch planning"], visual: "warehouse" },
];

export default function PublicSite() {
  const [selected, setSelected] = useState(0);
  const product = products[selected];
  function selectProduct(index: number, focus = false) { setSelected(index); if (focus) document.getElementById(`service-tab-${index}`)?.focus(); }
  return <MarketingShell cinematic><main id="main-content">
    <CinematicHero />
    <ValueAddedServices />
    <MissionStatement />
    <ShipmentJourney />
    {/* <section className="sl-section sl-products sl-motion-scene" id="products"><div className="sl-container"><div className="sl-section-heading" data-reveal><div><Eyebrow>OUR PRODUCTS</Eyebrow><h2>Different loads.<br /><em>One strong link.</em></h2></div><p>From a dedicated truck to your next storage requirement. Discover a movement plan that fits your business.</p></div>
      <div className="sl-product-explorer"><div className="sl-product-tabs" role="tablist" aria-label="Explore logistics products" aria-orientation="vertical">{products.map((item,i) => <button key={item.slug} id={`service-tab-${i}`} role="tab" aria-selected={selected===i} aria-controls="service-panel" tabIndex={selected===i?0:-1} onClick={() => selectProduct(i)} onKeyDown={event => { if (["ArrowDown","ArrowUp","Home","End"].includes(event.key)) { event.preventDefault(); selectProduct(event.key === "Home" ? 0 : event.key === "End" ? products.length-1 : (i+(event.key==="ArrowDown"?1:-1)+products.length)%products.length,true); } }}><strong>{item.name}</strong><Arrow diagonal /></button>)}</div>
        <div className="sl-product-panel" id="service-panel" role="tabpanel" aria-labelledby={`service-tab-${selected}`} key={product.slug}><div className="sl-product-visual"><span className="sl-product-visual-label">SHUN LINK / {product.name.toUpperCase()}</span><FreightGraphic variant={product.visual} /></div><div className="sl-product-copy"><small>{product.tag}</small><h3>{product.name}</h3><p>{product.description}</p><ul>{product.features.map(feature => <li key={feature}>{feature}</li>)}</ul><Link className="sl-text-link" href={`/products/${product.slug}`}>Explore {product.name.toLowerCase()} <Arrow diagonal /></Link></div></div>
      </div></div></section> */}
  </main></MarketingShell>;
}
