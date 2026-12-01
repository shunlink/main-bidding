import { Arrow, Eyebrow } from "./chrome";
import { MarketingLink as Link } from "./link";
import "./about-us-vision.css";

export function AboutUsVision() {
  return (
    <section className="sl-about-vision sl-motion-scene" id="our-vision" aria-labelledby="about-vision-heading">
      <div className="sl-about-vision-stage">
        <svg
          className="sl-about-vision-scene"
          viewBox="0 0 1024 342"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <image
            href="/brand/about-us-vision-photo.webp"
            width="1024"
            height="342"
            preserveAspectRatio="xMidYMid slice"
          />
        </svg>
        <div className="sl-about-vision-scrim" aria-hidden="true" />
        <div className="sl-container sl-about-vision-shell" data-reveal>
          <div className="sl-about-vision-copy">
            <Eyebrow>OUR VISION</Eyebrow>
            <h2 id="about-vision-heading">
              India&apos;s AI-Powered
              <br />
              <em>4PL Operating System.</em>
            </h2>
            <p>
              We envision a logistics ecosystem where intelligent technology, connected networks and seamless collaboration make the movement of goods simpler, smarter and more reliable.
            </p>
            <span className="sl-about-vision-rule" aria-hidden="true" />
            <p className="sl-about-vision-statement">
              We are not merely participating in the future of logistics. We are helping design it.
            </p>
          </div>
          <aside className="sl-about-vision-aside" aria-label="Vision themes">
            <p>
              <span>BIGGER</span>
              <span>OPPORTUNITIES.</span>
              <span>BRIGHTER</span>
              <span>TOMORROWS.</span>
            </p>
            <Link className="sl-button sl-button-yellow sl-about-vision-cta" href="/enquire">
              Partner With Us <Arrow />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
