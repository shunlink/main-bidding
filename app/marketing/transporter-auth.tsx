"use client";

import { FormEvent, useRef, useState } from "react";
import { ArrowRight, BarChart3, BusFront, Clock3, Coins, Eye, EyeOff, FileText, Handshake, LockKeyhole, Mail, MapPin, Network, ShieldCheck, TrendingUp, Truck, UserPlus, UsersRound } from "lucide-react";

const utilizationCards = [
  ["More Loads", "Consistent access to loads through our digital marketplace.", BusFront],
  ["Better Utilization", "Intelligent load matching and return-load opportunities.", BarChart3],
  ["Faster Payments", "Quick and transparent payment solutions.", Coins],
  ["Business Growth", "Opportunities with SMEs and large enterprises.", UsersRound],
] as const;

const supportCards = [
  ["Financial Support", "Fintech and working-capital support through strategic partners.", Coins],
  ["Compliance Support", "Documentation, compliance and operational assistance.", FileText],
  ["Technology", "Fleet management and visibility tools.", Network],
  ["Business Opportunities", "Connect with SMEs and large enterprises.", Handshake],
] as const;

export function TransporterAuth() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const heroRef = useRef<HTMLElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Your transporter sign-in details are ready to be connected.");
  }

  function scrollToLogin() {
    heroRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main id="main-content" className="sl-transporter-reference">
      <section ref={heroRef} className="sl-transporter-reference-hero">
        <div className="sl-transporter-reference-copy">
          <p className="sl-transporter-reference-kicker"><span />Partner with us <b>›</b> Transporters</p>
          <h1>More loads.<br /><em>Better utilization.</em><br />Stronger growth.</h1>
          <p>Partner with ShunLink to access loads, improve fleet utilization and build a sustainable, profitable transport business.</p>
          <div className="sl-transporter-reference-trust">
            <span><ShieldCheck />Reliable<br />Network</span>
            <span><TrendingUp />Higher<br />Earnings</span>
            <span><UsersRound />Long-Term<br />Partnerships</span>
          </div>
          <p className="sl-transporter-reference-script">Your Fleet<br />Our Support<br /><b>A Stronger Tomorrow</b></p>
        </div>
        <form className="sl-transporter-reference-card" onSubmit={submit}>
          <div className="sl-auth-reference-card-head">
            <span className="sl-auth-reference-card-badge"><Truck /></span>
            <div>
              <span className="sl-auth-reference-card-eyebrow">Transporter portal</span>
              <h2>Welcome back</h2>
            </div>
          </div>
          <p>Log in to your ShunLink transporter account</p>
          <label className="sl-transporter-reference-field"><Mail /><input name="identity" required placeholder="Mobile Number / Email / Transporter ID" /></label>
          <label className="sl-transporter-reference-field">
            <LockKeyhole />
            <input name="password" required minLength={8} type={showPassword ? "text" : "password"} placeholder="Password" />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff /> : <Eye />}</button>
          </label>
          <div className="sl-transporter-reference-options">
            <label><input type="checkbox" />Remember me</label>
            <button type="button" onClick={() => setMessage("Password reset instructions will be sent to your account email.")}>Forgot Password?</button>
          </div>
          {message && <p className="sl-transporter-reference-message" role="status">{message}</p>}
          <button className="sl-transporter-reference-submit" type="submit">Log In<ArrowRight /></button>
          <div className="sl-transporter-reference-or"><span>or</span></div>
          <button type="button" className="sl-transporter-reference-google"><b>G</b>Continue with Google</button>
          <div className="sl-auth-reference-signup">
            <p className="sl-auth-reference-signup-copy"><strong>New to ShunLink?</strong><span>Create your transporter account to start moving more loads.</span></p>
            <a className="sl-auth-reference-signup-button" href="/signup/vendor"><UserPlus />Create a transporter account<ArrowRight /></a>
          </div>
        </form>
      </section>

      <section className="sl-transporter-reference-section">
        <div className="sl-transporter-reference-head">
          <p className="sl-transporter-reference-kicker"><span />Why partner with ShunLink?</p>
          <h2>Built to keep <em>your fleet moving.</em></h2>
        </div>
        <div className="sl-transporter-reference-grid four">
          {utilizationCards.map(([title, copy, Icon]) => (
            <article key={title}><span><Icon /></span><h3>{title}</h3><p>{copy}</p></article>
          ))}
        </div>
      </section>

      <section className="sl-transporter-reference-how">
        <div>
          <p className="sl-transporter-reference-kicker"><span />How it works</p>
          <h2>Your fleet. <em>More opportunities.</em></h2>
          <p>From finding the right load to reducing empty return trips, ShunLink helps you keep your vehicles productive.</p>
          <div className="sl-transporter-reference-steps">
            {[[BusFront, "Your Fleet"], [Network, "ShunLink Marketplace"], [FileText, "Load Opportunities"], [TrendingUp, "Intelligent Matching"], [MapPin, "Return Load Opportunity"], [BarChart3, "More Productive Vehicles"]].map(([Icon, label]) => (
              <div key={label as string}><span><Icon /></span><b>{label as string}</b></div>
            ))}
          </div>
        </div>
        <div className="sl-transporter-reference-how-art" aria-hidden="true" />
      </section>

      <section className="sl-transporter-reference-section sl-transporter-reference-support">
        <div className="sl-transporter-reference-head">
          <p className="sl-transporter-reference-kicker"><span />More than loads</p>
          <h2>Support for your business,<br /><em>beyond the load.</em></h2>
        </div>
        <div className="sl-transporter-reference-grid four">
          {supportCards.map(([title, copy, Icon]) => (
            <article key={title}><span><Icon /></span><h3>{title}</h3><p>{copy}</p></article>
          ))}
          <div className="sl-transporter-reference-support-art" aria-hidden="true" />
        </div>
      </section>

      <section className="sl-transporter-reference-driver">
        <div>
          <p className="sl-transporter-reference-kicker"><span />Driver enablement</p>
          <h2>The right driver for the right vehicle.</h2>
          <p>Access skilled, verified and trained drivers through our Driver Sourcing and Management Module, ensuring uninterrupted operations.</p>
        </div>
        <div className="sl-transporter-reference-driver-steps">
          {[[UsersRound, "Driver Sourcing"], [ShieldCheck, "Verified & Trained Drivers"], [BusFront, "Vehicles on Road"], [Clock3, "Less Downtime"]].map(([Icon, label]) => (
            <div key={label as string}><span><Icon /></span><b>{label as string}</b></div>
          ))}
        </div>
      </section>

      <section className="sl-transporter-reference-cta">
        <div className="sl-transporter-reference-cta-copy">
          <h2>Ready to grow your fleet business?</h2>
          <div className="sl-transporter-reference-cta-actions" style={{marginTop:"25px"}}>
            <a className="is-primary" href="/signup/vendor">Join ShunLink<ArrowRight /></a>
            <button type="button" className="is-secondary" onClick={scrollToLogin}>Log In<ArrowRight /></button>
          </div>
        </div>
        <p className="sl-transporter-reference-cta-script">A Stronger India<br />On The Move</p>
      </section>
    </main>
  );
}
