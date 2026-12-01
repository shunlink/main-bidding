import type { Metadata } from "next";

import { Eyebrow, MarketingShell } from "../marketing/chrome";
import { FindFreightFeed } from "../marketing/find-freight-feed";
import "../marketing/find-freight.css";

export const metadata: Metadata = {
  title: "Find freight & available trucks | SHUN LINK",
  description:
    "Browse live empty vehicles posted by verified carriers on ShunLink and book capacity for your next shipment.",
};

export default function FindFreightPage() {
  return (
    <MarketingShell>
      <main id="main-content">
        <section className="sl-section sl-find-freight-hero">
          <div className="sl-container">
            <Eyebrow>LIVE CAPACITY</Eyebrow>
            <h1>
              Available trucks,
              <br />
              <em>updated in real time.</em>
            </h1>
            <p>
              Carriers post empty vehicles from the ShunLink bidding portal. When a truck
              matches your lane, book it and our team will follow up on your enquiry.
            </p>
          </div>
        </section>
        <FindFreightFeed />
      </main>
    </MarketingShell>
  );
}
