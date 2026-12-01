"use client";

import { ArrowRight, BarChart3, Lightbulb, Mail, Mountain, UsersRound } from "lucide-react";

const buildCards = [
  ["Build", "Work on problems that matter.", UsersRound],
  ["Learn", "Grow alongside a team building something ambitious.", Lightbulb],
  ["Impact", "Help improve how people and businesses move across India.", BarChart3],
] as const;

const peopleCards = [
  ["Think boldly.", Mountain],
  ["Take ownership.", UsersRound],
  ["Stay curious.", Lightbulb],
  ["Build for people.", UsersRound],
] as const;

export function CareersPage() {
  return (
    <main id="main-content" className="sl-careers-reference">
      <section className="sl-careers-reference-hero">
        <div className="sl-careers-reference-hero-copy">
          <p className="sl-careers-reference-kicker"><span />Careers</p>
          <h1>Build what<br />moves<br /><em>India forward.</em></h1>
          <p>We&apos;re building ShunLink for people who want to solve meaningful problems, work with purpose, and help shape the future of logistics.</p>
          <p className="sl-careers-reference-script">Real People.<br />Real Impact.</p>
        </div>
      </section>

      <section className="sl-careers-reference-section">
        <div className="sl-careers-reference-head">
          <p className="sl-careers-reference-kicker"><span />Why ShunLink</p>
          <h2>Come build <em>with us.</em></h2>
        </div>
        <div className="sl-careers-reference-build-grid">
          {buildCards.map(([title, copy, Icon]) => (
            <article key={title}><span><Icon /></span><h3>{title}</h3><p>{copy}</p></article>
          ))}
        </div>
      </section>

      <section className="sl-careers-reference-people">
        <div className="sl-careers-reference-head">
          <p className="sl-careers-reference-kicker"><span />The kind of people we look for</p>
          <h2>We&apos;re looking for people who...</h2>
        </div>
        <div className="sl-careers-reference-people-grid">
          {peopleCards.map(([title, Icon]) => (
            <article key={title}><span><Icon /></span><h3>{title}</h3></article>
          ))}
        </div>
      </section>

      <section className="sl-careers-reference-contact">
        <p className="sl-careers-reference-contact-script">Better Connections<br />A Brighter Tomorrow</p>
        <div className="sl-careers-reference-contact-card">
          <p className="sl-careers-reference-kicker"><span />Let&apos;s talk</p>
          <h2>Don&apos;t see a role?<br /><em>Let&apos;s still talk.</em></h2>
          <p>If you believe you can contribute to what we&apos;re building at ShunLink, we&apos;d love to hear from you.</p>
          <div className="sl-careers-reference-email">
            <Mail />
            <div>
              <span>Connect with our Founder</span>
              <strong>founder@shunlink.in</strong>
            </div>
          </div>
          <a href="mailto:founder@shunlink.in">Write to us <ArrowRight /></a>
        </div>
      </section>
    </main>
  );
}
