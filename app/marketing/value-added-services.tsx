"use client";

import { Eyebrow } from "./chrome";
import {VasCard} from "./vas"
import "./home-sections.css";


export function ValueAddedServices() {
  return <section className="sl-vas sl-motion-scene" id="value-added-services" aria-labelledby="vas-heading">
    <div className="sl-container" data-reveal>
      <div className="sl-vas-intro">
        <div className="sl-vas-intro-copy">
          <Eyebrow>VALUE ADDED SERVICES</Eyebrow>
          <h2 id="vas-heading">More Support. <em>For A Stronger</em> Journey.</h2>
        </div>
        <div className="sl-vas-intro-rule" aria-hidden="true" />
        <p className="sl-vas-intro-note">Beyond transportation, we provide essential services that keep you moving — financially, legally and operationally.</p>
      </div>
      <VasCard />
    </div>
  </section>;
}
