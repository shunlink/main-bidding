"use client";

import { MarketingLink as Link } from "./link";

import { FormEvent, useState } from "react";
import { Arrow, Eyebrow, FreightGraphic, MarketingShell } from "./chrome";
import { CustomerAuth } from "./customer-auth";
import { SaarthiAuth } from "./saarthi-auth";
import { TransporterAuth } from "./transporter-auth";
import { Enquiry } from "./enquiry";
import { AboutUsHero } from "./about-us-hero";
import { AboutUsEcosystem } from "./about-us-ecosystem";
import { AboutUsWhy } from "./about-us-why";
import { AboutUsVision } from "./about-us-vision";
import { AboutUsBelieve } from "./about-us-believe";
import { AboutUsExplore } from "./about-us-explore";
import { FoundingTeam } from "./founding-team";
import { InvestorPerspective } from "./investor-perspective";
import { Sponsorship } from "./sponsorship";
import { MediaCorner } from "./media-corner";
import type { MediaStory } from "./media-stories";
import type { LogisticsTriviaItem } from "./logistics-trivia-articles";
import { LogisticsTrivia } from "./logistics-trivia";
import { GreenPencilFoundation } from "./green-pencil-foundation";
import { FullTruckload } from "./full-truckload";
import { PartTruckload } from "./part-truckload";
import { CourierExpressParcel } from "./courier-express-parcel";
import { FreightForwarding } from "./freight-forwarding";
import { Warehousing } from "./warehousing";
import { Salt } from "./salt";
import { Vas } from "./vas";
import { DigitalCourier } from "./digital-courier";
import { ShunAssist } from "./shunassist";
import { CareersPage } from "./careers-page";
import { MarketingPage, marketingPages } from "./content";

function TrackingEntry() {
  const [error, setError] = useState("");
  function openTracking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const raw = String(new FormData(event.currentTarget).get("tracking") || "").trim();
    try {
      const link = new URL(raw, "https://shunlink.in");
      if (link.origin !== "https://shunlink.in" || !/^\/track\/[A-Za-z0-9_-]{12,200}\/?$/.test(link.pathname) || link.search || link.hash || link.username || link.password) throw new Error("Use the complete SHUN LINK tracking link shared by your operations contact. An LR number alone is not a tracking link.");
      window.location.assign(link.pathname);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Please enter a valid SHUN LINK tracking link."); }
  }
  return <section className="sl-section sl-tracking-section" id="track"><div className="sl-container"><Eyebrow>HAVE A TRACKING LINK?</Eyebrow><h2>Follow your shipment.</h2><p>Paste the secure link shared by your SHUN LINK operations contact. We won’t expose shipments through guessable vehicle or LR numbers.</p><form className="sl-tracking-form" onSubmit={openTracking}><label>SHUN LINK tracking link<input type="text" name="tracking" required placeholder="https://shunlink.in/track/…" /></label><button className="sl-button sl-button-black" type="submit">Open tracking <Arrow /></button>{error && <p className="sl-form-error" role="alert">{error}</p>}</form></div></section>;
}

export default function MarketingDetail({
  page,
  mediaStories,
  logisticsTriviaItems,
}: {
  page: MarketingPage;
  mediaStories?: MediaStory[];
  logisticsTriviaItems?: LogisticsTriviaItem[];
}) {
  const related = page.relatedSlugs
    ? page.relatedSlugs.flatMap(slug => marketingPages.filter(item => item.slug === slug && item.slug !== page.slug)).slice(0, 3)
    : marketingPages.filter(item => item.group === page.group && item.slug !== page.slug).slice(0, 3);
  const isArticle = page.group === "insights" || page.group === "legal";
  const visual = /warehousing|wms|fulfilment/.test(page.slug) ? "warehouse" : /parcel|courier|part-truckload/.test(page.slug) ? "parcel" : "truck";
  const isAbout = page.slug === "company/about";
  const heroIntro = isAbout ? null : <p>{page.intro}</p>;
  const companyArt = <><span>CONNECTED.<br />PURPOSEFUL.<br />HUMAN.</span><b>↗</b></>;
  const isCustomer = page.slug === "programmes/customer";
  const isTransporter = page.slug === "programmes/transporter";
  const isSaarthi = page.slug === "programmes/pilot";
  const hideProgramme = isCustomer || isTransporter || isSaarthi;
  if (page.slug === "company/founding-team") {
    return <MarketingShell><main id="main-content"><FoundingTeam /></main></MarketingShell>;
  }
  if (page.slug === "company/investor-message") {
    return <MarketingShell><main id="main-content"><InvestorPerspective /></main></MarketingShell>;
  }
  if (page.slug === "company/sponsorship") {
    return <MarketingShell><main id="main-content"><Sponsorship /></main></MarketingShell>;
  }
  if (page.slug === "company/media") {
    return (
      <MarketingShell>
        <main id="main-content">
          <MediaCorner stories={mediaStories ?? []} />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "company/logistics-trivia") {
    return (
      <MarketingShell>
        <main id="main-content">
          <LogisticsTrivia items={logisticsTriviaItems ?? []} />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "company/green-pencil-foundation") {
    return (
      <MarketingShell>
        <main id="main-content">
          <GreenPencilFoundation />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "products/full-truckload") {
    return (
      <MarketingShell>
        <main id="main-content">
          <FullTruckload />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "products/part-truckload") {
    return (
      <MarketingShell>
        <main id="main-content">
          <PartTruckload />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "products/courier") {
    return (
      <MarketingShell>
        <main id="main-content">
          <CourierExpressParcel />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "products/freight-forwarding") {
    return (
      <MarketingShell>
        <main id="main-content">
          <FreightForwarding />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "products/warehousing") {
    return (
      <MarketingShell>
        <main id="main-content">
          <Warehousing />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "solutions/salt") {
    return (
      <MarketingShell>
        <main id="main-content">
          <Salt />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "solutions/vas") {
    return (
      <MarketingShell>
        <main id="main-content">
          <Vas />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "solutions/digital-courier") {
    return (
      <MarketingShell>
        <main id="main-content">
          <DigitalCourier />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "solutions/shunassist") {
    return (
      <MarketingShell>
        <main id="main-content">
          <ShunAssist />
        </main>
      </MarketingShell>
    );
  }
  if (page.slug === "careers") {
    return <MarketingShell><CareersPage /></MarketingShell>;
  }
  const programmeSource = <>
    {isAbout && <AboutUsHero />}
    {isAbout && <AboutUsWhy />}
    {isAbout && <AboutUsEcosystem />}
    {isAbout && <AboutUsBelieve />}
    {isAbout && <AboutUsVision />}
    {isAbout && <AboutUsExplore />}
    {!isAbout && <>
      <section className={`sl-detail-hero sl-detail-${page.group}`}><div className="sl-container"><nav className="sl-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span>{page.label}</span></nav><div className="sl-detail-hero-grid"><div><Eyebrow>{page.eyebrow}</Eyebrow><h1>{page.title}</h1>{heroIntro}{page.status && <span className="sl-status">{page.status}</span>}<Link className="sl-button sl-button-black" href={isArticle ? "/#enquire" : "#enquire"}>{page.cta}<Arrow diagonal /></Link></div><div className="sl-detail-art" aria-hidden="true">{page.group === "products" || page.group === "solutions" ? <FreightGraphic variant={visual} /> : companyArt}<small>THE SHUN LINK PERSPECTIVE</small></div></div></div></section>
      {page.slug === "programmes/pilot" && <section className="sl-container sl-programme-steps" aria-label="Proposed pilot programme pathway">{["Onboarding", "Training", "Certification", "Placement support"].map((step, index) => <div className="sl-step" key={step}><span>0{index+1}</span><h2>{step}</h2><p>{["Express interest and discuss your experience.", "Explore proposed safety and skill development.", "Assessment and certification arrangements to be confirmed.", "Opportunities depend on readiness and partner vacancies."][index]}</p></div>)}</section>}
      <section className="sl-section"><div className="sl-container sl-detail-body"><div className="sl-detail-sections">{page.sections.map((section,index) => <article className="sl-detail-section" key={section.title}><span>0{index+1}</span><div><h2>{section.title}</h2><p>{section.body}</p></div></article>)}</div>{page.bullets && <aside className="sl-detail-aside"><Eyebrow>AT A GLANCE</Eyebrow><h2>{page.label}</h2><ul className="sl-bullet-list">{page.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul><Link className="sl-text-link" href={isArticle ? "/#enquire" : "#enquire"}>Start a conversation <Arrow diagonal /></Link></aside>}</div></section>
      {page.slug === "company/founding-team" && <section className="sl-section sl-founders-section"><div className="sl-container"><Eyebrow>THE FOUNDING TEAM</Eyebrow><h2>Different strengths.<br />A connected ambition.</h2><div className="sl-founders">{[{initials:"HP",name:"Hritesh Pathak",role:"Founder",focus:"Business leadership & enterprise logistics",bio:"Experience across logistics P&L leadership, distribution networks and enterprise relationships, including roles at DTDC and Xpressbees."},{initials:"GM",name:"Gaurav K Mishra, FRM",role:"Co-founder",focus:"Finance, valuation & business strategy",bio:"A finance professional with experience in valuation, financial modelling and entrepreneurship, including work in EY’s Quant Finance & Economics team."},{initials:"SK",name:"Sunil Kumar",role:"Co-founder",focus:"Supply, transport operations & partnerships",bio:"Over 15 years in logistics and supply chain, with experience across Xpressbees, Delhivery, BlackBuck and GoGoX, spanning vendor management, sourcing and brokerage operations."}].map(person => <article className="sl-founder" key={person.name}><div className="sl-founder-initials" aria-hidden="true">{person.initials}<Arrow diagonal /></div><small>{person.role}</small><h3>{person.name}</h3><strong>{person.focus}</strong><p>{person.bio}</p></article>)}</div></div></section>}
      {page.slug === "company/scribe" && <section className="sl-section"><div className="sl-container sl-related-grid">{marketingPages.filter(item => item.group === "insights").map(item => <Link href={`/${item.slug}`} key={item.slug}><Eyebrow>{item.eyebrow}</Eyebrow><h2>{item.title}</h2><p>{item.intro}</p><span className="sl-text-link">Read the article <Arrow diagonal /></span></Link>)}</div></section>}
      {page.slug === "solutions/tracking" && <TrackingEntry />}
      {page.faq && <section className="sl-section sl-faq"><div className="sl-container"><Eyebrow>A LITTLE MORE CLARITY</Eyebrow><h2>Questions, connected<br />with answers.</h2>{page.faq.map(item => <details key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div></section>}
      {related.length > 0 && <section className="sl-section sl-related"><div className="sl-container"><Eyebrow>KEEP EXPLORING</Eyebrow><div className="sl-related-grid">{related.map(item => <Link href={`/${item.slug}`} key={item.slug}><small>{item.eyebrow}</small><h3>{item.label}</h3><p>{item.intro}</p><Arrow diagonal /></Link>)}</div></div></section>}
      {!isArticle && <Enquiry key={page.slug} initialService={page.enquiry} />}
    </>}
  </>;
  return <MarketingShell cinematic={isAbout}>
    {isCustomer && <CustomerAuth />}
    {isTransporter && <TransporterAuth />}
    {isSaarthi && <SaarthiAuth />}
    {hideProgramme ? <div hidden aria-hidden="true">{programmeSource}</div> : <main id="main-content">{programmeSource}</main>}
  </MarketingShell>;
}
