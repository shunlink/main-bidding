"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, BarChart3, Building2, Eye, EyeOff, Headphones, LockKeyhole, Mail, Settings, ShieldCheck, UserPlus, UsersRound } from "lucide-react";

export function CustomerAuth() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Your sign-in details are ready to be connected to customer access.");
  }

  return (
    <main id="main-content" className="sl-customer-auth-reference">
      <section className="sl-customer-auth-reference-hero">
        <div className="sl-customer-auth-reference-copy">
          {/* <BrandArtwork className="sl-customer-auth-reference-logo" /> */}
          <p className="sl-customer-auth-reference-kicker"><span />Partner with us <b>›</b> Customers</p>
          <h1>Customers<br /><em>Smarter logistics.</em><br />Stronger business<br />partnerships.</h1>
          <p>Partner with ShunLink to experience a seamless, reliable, and hassle-free logistics ecosystem designed to support your business growth.</p>
          <div className="sl-customer-auth-reference-trust"><span><ShieldCheck />Trusted<br />Network</span><span><Settings />Efficient<br />Operations</span><span><BarChart3 />Sustainable<br />Growth</span></div>
          <p className="sl-customer-auth-reference-script">Your<br />Growth<br /><b>Our Priority.</b></p>
        </div>
        <form className="sl-customer-auth-reference-card" onSubmit={submit}>
          <div className="sl-auth-reference-card-head">
            <span className="sl-auth-reference-card-badge"><Building2 /></span>
            <div>
              <span className="sl-auth-reference-card-eyebrow">Customer portal</span>
              <h2>Welcome back</h2>
            </div>
          </div>
          <p className="sl-customer-auth-reference-subtitle">Log in to your ShunLink customer account</p>
          <label className="sl-customer-auth-reference-field"><span><Mail /></span><input name="email" type="email" required maxLength={160} autoComplete="email" placeholder="Email Address or Customer ID" /></label>
          <label className="sl-customer-auth-reference-field"><span><LockKeyhole /></span><input name="password" type={showPassword ? "text" : "password"} required minLength={8} maxLength={80} autoComplete="current-password" placeholder="Password" /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff /> : <Eye />}</button></label>
          <div className="sl-customer-auth-reference-options"><label><input type="checkbox" name="remember" /><span>Remember me</span></label><button type="button" onClick={() => setMessage("Password reset instructions will be sent to your account email.")}>Forgot Password?</button></div>
          {message && <p className="sl-customer-auth-reference-message" role="status">{message}</p>}
          <button className="sl-customer-auth-reference-submit" type="submit">Log In<ArrowRight /></button>
          <div className="sl-customer-auth-reference-or"><span>or</span></div>
          <button className="sl-customer-auth-reference-google" type="button"><b>G</b>Continue with Google</button>
          <div className="sl-auth-reference-signup">
            <p className="sl-auth-reference-signup-copy"><strong>New to ShunLink?</strong><span>Create your customer account to get started.</span></p>
            <a className="sl-auth-reference-signup-button" href="/signup/client"><UserPlus />Create a customer account<ArrowRight /></a>
          </div>
        </form>
      </section>
      <section className="sl-customer-auth-reference-support"><div className="sl-customer-auth-reference-support-heading"><p className="sl-customer-auth-reference-kicker"><span />Why partner with ShunLink?</p><h2>Built to support <em>your business.</em></h2></div><div className="sl-customer-auth-reference-benefits"><article><span><ShieldCheck /></span><h3>Verified<br />Fleet Partners</h3><p>Quality-assured and<br />compliant operators.</p></article><article><span><BarChart3 /></span><h3>Reliable<br />Logistics</h3><p>Minimal disruptions,<br />better efficiency.</p></article><article><span><Settings /></span><h3>Intelligent<br />Planning</h3><p>Data-driven decisions<br />for optimized operations.</p></article><article><span><UsersRound /></span><h3>Dedicated<br />Support</h3><p>A long-term partner<br />for your growth.</p></article></div></section>
      <section className="sl-customer-auth-reference-commitment"><div className="sl-customer-auth-reference-commitment-copy"><p className="sl-customer-auth-reference-kicker"><span />Our commitment</p><h2>Enabling progress<br />for a <em>stronger tomorrow.</em></h2><p>At ShunLink, we do not just move goods - we enable uninterrupted trade and commerce through verified fleet partners, intelligent planning, and experienced logistics professionals.</p><a href="/enquire"><button type="button" style={{display:'flex', justifyContent:"center", alignItems:"center"}}>Learn More <ArrowRight /></button></a></div><div className="sl-customer-auth-reference-commitment-art" aria-hidden="true" /></section>
      <div className="sl-customer-auth-reference-help"><Headphones /><div><strong>Need help getting started?</strong><span>Our team is here to assist you.</span></div><a href="mailto:founder@shunlink.in">Contact Our Team <ArrowRight /></a></div>
    </main>
  );
}
