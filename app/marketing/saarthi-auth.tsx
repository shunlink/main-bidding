"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff, Headphones, LockKeyhole, Phone, UserPlus, UserRound } from "lucide-react";

const supportCards = [
  ["Get Work", "Access verified job opportunities with trusted fleet operators.", "saarthi-work.webp"],
  ["Learn & Grow", "Get training, improve your skills and build a stronger career.", "saarthi-learn.webp"],
  ["Earn & Progress", "Find better opportunities and increase your earning potential.", "saarthi-earn.webp"],
  ["Get Support", "Access financial, health and welfare support for you and your family.", "saarthi-support.webp"],
] as const;

const careCards = [
  ["Financial Support", "Better earning opportunities and access to financial solutions.", "saarthi-finance.webp"],
  ["Health & Security", "Insurance, healthcare and government welfare support.", "saarthi-health.webp"],
  ["Family & Well-being", "Counseling, family engagement and a healthier, happier life.", "saarthi-family.webp"],
] as const;

export function SaarthiAuth() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Your Saarthi sign-in details are ready to be connected.");
  }

  return (
    <main id="main-content" className="sl-saarthi-reference">
      <section className="sl-saarthi-reference-hero">
        <div className="sl-saarthi-reference-hero-copy">
          <p className="sl-saarthi-reference-kicker"><span />Partner with us <b>›</b> Saarthi</p>
          <h1>Your journey.<br />Your growth.<br /><em>Your Saarthi.</em></h1>
          <p>Saarthi is here to support you at every mile — with better opportunities, skills, and a brighter tomorrow.</p>
          <p className="sl-saarthi-reference-script">Saath<br />Hamesha Aage</p>
        </div>
        <form className="sl-saarthi-reference-card" onSubmit={submit}>
          <div className="sl-auth-reference-card-head">
            <span className="sl-auth-reference-card-badge"><UserRound /></span>
            <div>
              <span className="sl-auth-reference-card-eyebrow">Saarthi portal</span>
              <h2>Welcome to Saarthi</h2>
            </div>
          </div>
          <p>Log in to your Saarthi account</p>
          <label className="sl-saarthi-reference-field"><Phone /><input name="phone" required inputMode="tel" placeholder="Mobile Number / Saarthi ID" /></label>
          <label className="sl-saarthi-reference-field">
            <LockKeyhole />
            <input name="password" required minLength={8} type={showPassword ? "text" : "password"} placeholder="Password" />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff /> : <Eye />}</button>
          </label>
          <div className="sl-saarthi-reference-options">
            <label><input type="checkbox" />Remember me</label>
            <button type="button" onClick={() => setMessage("Password reset instructions will be sent to your account email.")}>Forgot Password?</button>
          </div>
          {message && <p className="sl-saarthi-reference-message" role="status">{message}</p>}
          <button className="sl-saarthi-reference-submit" type="submit">Log In<ArrowRight /></button>
          <div className="sl-saarthi-reference-or"><span>or</span></div>
          <button type="button" className="sl-saarthi-reference-google"><b>G</b>Continue with Google</button>
          <div className="sl-auth-reference-signup">
            <p className="sl-auth-reference-signup-copy"><strong>New to Saarthi?</strong><span>Create your driver account to begin your journey.</span></p>
            <a className="sl-auth-reference-signup-button" href="/signup/driver"><UserPlus />Create a Saarthi account<ArrowRight /></a>
          </div>
        </form>
      </section>

      <section className="sl-saarthi-reference-section sl-saarthi-reference-support">
        <div className="sl-saarthi-reference-section-head">
          <p className="sl-saarthi-reference-kicker"><span />What Saarthi can help you with</p>
          <h2>Work. Learn. Grow. <em>Get Support.</em></h2>
          <p>Everything you need for a better tomorrow, on one platform.</p>
        </div>
        <div className="sl-saarthi-reference-card-grid sl-saarthi-reference-card-grid-four">
          {supportCards.map(([title, copy, image]) => (
            <article className="sl-saarthi-reference-image-card" key={title} style={{ backgroundImage: `url('/brand/${image}')` }}>
              <div><h3>{title}</h3><p>{copy}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="sl-saarthi-reference-journey">
        <div className="sl-saarthi-reference-journey-copy">
          <p className="sl-saarthi-reference-kicker"><span />Your journey with Saarthi</p>
          <h2>From here to a brighter tomorrow.</h2>
          <div className="sl-saarthi-reference-steps">
            {["Join Saarthi", "Get Verified", "Train & Learn", "Find Opportunities", "Grow Your Career"].map((step, index) => (
              <div key={step}><b>{index + 1}</b><span>{step}</span></div>
            ))}
          </div>
        </div>
        <div className="sl-saarthi-reference-journey-art" aria-hidden="true" />
      </section>

      <section className="sl-saarthi-reference-section sl-saarthi-reference-care">
        <div className="sl-saarthi-reference-section-head">
          <p className="sl-saarthi-reference-kicker"><span />Beyond driving</p>
          <h2>Because your life matters too.</h2>
          <p>Saarthi is committed to your well-being, on and off the road.</p>
        </div>
        <div className="sl-saarthi-reference-card-grid">
          {careCards.map(([title, copy, image]) => (
            <article className="sl-saarthi-reference-image-card" key={title} style={{ backgroundImage: `url('/brand/${image}')` }}>
              <div><h3>{title}</h3><p>{copy}</p></div>
            </article>
          ))}
        </div>
      </section>

      <div className="sl-saarthi-reference-help">
        <Headphones />
        <div>
          <strong>Need help getting started?</strong>
          <span>Our team is here to assist you.</span>
        </div>
        <a href="mailto:founder@shunlink.in">Contact Our Team <ArrowRight /></a>
      </div>
    </main>
  );
}
