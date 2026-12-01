import { Eyebrow } from "./chrome";
import "./about-us-why.css";

export function AboutUsWhy() {
  return (
    <section className="sl-about-why sl-motion-scene" id="why-shunlink" aria-labelledby="about-why-heading">
      <div className="sl-about-why-stage">
        <div className="sl-about-why-photo" aria-hidden="true">
          <img
            className="sl-about-why-photo-img"
            src="/brand/about-us-why-bg.webp"
            width={800}
            height={560}
            alt=""
            decoding="async"
          />
        </div>
        <div className="sl-container sl-about-why-content" data-reveal>
          <div className="sl-about-why-copy">
            <Eyebrow>WHY SHUNLINK</Eyebrow>
            <h2 id="about-why-heading">
              Logistics Is More Than <em>Moving Goods.</em>
            </h2>
            <p>The future of logistics depends on how well the entire ecosystem works together.</p>
            <p>
              ShunLink was built to make technology more accessible across the trucking community — from enterprises and SMEs to fleet operators and drivers — including participants who have traditionally remained outside organized digital systems.
            </p>
            <p>
              Our focus is simple: make logistics more connected, transparent and accessible, while creating opportunities for every stakeholder to grow.
            </p>
          </div>
        </div>
        <blockquote className="sl-about-why-quote">
          <span className="sl-about-why-quote-mark sl-about-why-quote-mark-top" aria-hidden="true" />
          <p>&ldquo;When people move forward, commerce never stands still.&rdquo;</p>
          <span className="sl-about-why-quote-mark sl-about-why-quote-mark-bottom" aria-hidden="true" />
        </blockquote>
        <p className="sl-about-why-tagline" aria-hidden="true">
          <span>DRIVEN</span>
          <span>BY PEOPLE.</span>
          <span>POWERED</span>
          <span>BY POSSIBILITY.</span>
        </p>
      </div>
    </section>
  );
}
