"use client";

import { MarketingLink as Link } from "./link";
import { useState } from "react";
import { Arrow, Eyebrow } from "./chrome";
import { EnquiryForm } from "./enquiry-form";

export { enquiryServices, getEnquiryServiceForPath, resolveEnquiryService } from "./enquiry-form";

export function Enquiry({ initialService = "Full truckload" }: { initialService?: string }) {
  const [reference, setReference] = useState("");

  return (
    <section className="sl-enquiry sl-section" id="enquire">
      <div className="sl-container sl-enquiry-grid">
        <div className="sl-enquiry-copy">
          <Eyebrow>YOUR NEXT MOVE</Eyebrow>
          <h2>Good things<br />start with<br /><em>a connection.</em></h2>
          <p>One load, a recurring lane, a technology requirement or a new partnership. Tell us what you have in mind.</p>
          <Link className="sl-email-link" href="mailto:founder@shunlink.in">founder@shunlink.in <Arrow diagonal /></Link>
          <div className="sl-contact-stamp" aria-hidden="true"><span>LET’S</span><b>LINK.</b><Arrow diagonal /></div>
        </div>

        {reference ? (
          <div className="sl-success" role="status">
            <span className="sl-success-icon">✓</span>
            <Eyebrow>CONNECTION MADE</Eyebrow>
            <h3>Your request is with our team.</h3>
            <p>We’ll review your requirements and contact you using the details you provided. This is an enquiry, not a confirmed booking.</p>
            <small>Reference: {reference}</small>
            <button className="sl-button sl-button-black" onClick={() => setReference("")}>Send another enquiry <Arrow /></button>
          </div>
        ) : (
          <EnquiryForm
            key={initialService}
            initialService={initialService}
            variant="page"
            onSuccess={setReference}
            submitIcon={<Arrow diagonal />}
          />
        )}
      </div>
    </section>
  );
}
