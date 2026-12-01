"use client";

import { MarketingLink as Link } from "./link";

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
  contactInfo,
  footerCompanyLinks,
  footerPlatformGroups,
  footerPartnerLinks,
  footerProductLinks,
  footerSocialLinks,
  primaryNavMenus,
  type FooterLinkGroup,
  type NavMegaMenu,
  type NavSection,
} from "./navigation";
import { MotionRoot } from "./motion";
import { BrandArtwork } from "./brand-artwork";
import "./marketing.css";
import "./page-styles";

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? "M6 18 18 6M6 6h12v12" : "M4 12h16m-6-6 6 6-6 6"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function ChevronDown({ open = false }: { open?: boolean }) {
  return (
    <svg className={`sl-nav-chevron${open ? " is-open" : ""}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return <Link className={`sl-brand ${light ? "sl-brand-light" : ""}`} href="/" aria-label="SHUN LINK home">
    <BrandArtwork />
  </Link>;
}

function NavMegaIntro({ title, note }: { title: string; note: string }) {
  return <div className="sl-mega-intro"><small>EXPLORE SHUN LINK</small><strong>{title}</strong><span>{note}</span></div>;
}

function NavMegaLinks({ items, onNavigate }: { items: { label: string; href: string }[]; onNavigate: () => void }) {
  return <div className="sl-mega-links">{items.map(item => <Link key={`${item.href}-${item.label}`} href={item.href} onClick={onNavigate}>{item.label}<Arrow /></Link>)}</div>;
}

function NavServiceSections({ sections, onNavigate }: { sections: NavSection[]; onNavigate: () => void }) {
  return <div className="sl-mega-sections">{sections.map(section => <div className="sl-mega-section" key={section.label}>
    {section.href
      ? <Link className="sl-mega-section-title" href={section.href} onClick={onNavigate}>{section.label}</Link>
      : <p className="sl-mega-section-title">{section.label}</p>}
    {section.description && <p className="sl-mega-section-desc">{section.description}</p>}
    <ul>{section.items.map(item => <li key={`${section.label}-${item.label}`}><span className="sl-mega-section-item">{item.label}</span></li>)}</ul>
  </div>)}</div>;
}

function NavMegaPanel({ menu, onNavigate }: { menu: NavMegaMenu; onNavigate: () => void }) {
  if (menu.kind === "sections" && menu.sections) {
    return <div className="sl-mega sl-mega-services" id={menu.panelId}>
      <NavMegaIntro title={menu.introTitle} note={menu.introNote} />
      <NavServiceSections sections={menu.sections} onNavigate={onNavigate} />
    </div>;
  }
  return <div className="sl-mega" id={menu.panelId}><NavMegaIntro title={menu.introTitle} note={menu.introNote} />{menu.items && <NavMegaLinks items={menu.items} onNavigate={onNavigate} />}</div>;
}

function NavMenuTrigger({
  menu,
  isOpen,
  onToggle,
  onNavigate,
}: {
  menu: NavMegaMenu;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  if (menu.triggerHref) {
    return <div className="sl-nav-group-trigger">
      <Link href={menu.triggerHref} onClick={onNavigate}>
        <span className="sl-nav-label">{menu.label}</span>
      </Link>
      <button type="button" aria-expanded={isOpen} aria-controls={menu.panelId} aria-label={`${menu.label} menu`} onClick={onToggle}>
        <ChevronDown open={isOpen} />
      </button>
    </div>;
  }
  return <button type="button" aria-expanded={isOpen} aria-controls={menu.panelId} onClick={onToggle}>
    <span className="sl-nav-label">{menu.label}</span>
    <ChevronDown open={isOpen} />
  </button>;
}

function FooterSocialIcon({ network }: { network: typeof footerSocialLinks[number]["label"] }) {
  if (network === "LinkedIn") {
    return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 8.5h3v11h-3v-11Zm1.5-4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM10 8.5h2.9v1.5h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.59v6.47h-3v-5.74c0-1.37-.03-3.13-1.91-3.13-1.91 0-2.2 1.49-2.2 3.03v5.84H10V8.5Z" /></svg>;
  }
  if (network === "X") {
    return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m13.2 11.2 5-5.7h-1.2l-4.3 4.9-3.5-4.9H5.5l5.2 7.3-5.2 6h1.2l4.6-5.2 3.7 5.2h3.1l-5.4-7.5Z" /></svg>;
  }
  if (network === "YouTube") {
    return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.09 5 12 5 12 5s-6.09 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.91 19 12 19 12 19s6.09 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z" /></svg>;
  }
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5.1a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm5.9-1.3a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" /></svg>;
}

function FooterPlatformGroup({ group }: { group: FooterLinkGroup }) {
  return <div className="sl-footer-platform-group">
    {group.href
      ? <Link className="sl-footer-platform-title" href={group.href}>{group.title}</Link>
      : <p className="sl-footer-platform-title">{group.title}</p>}
  </div>;
}

function FooterSection({
  title,
  className,
  children,
}: {
  title: string;
  className: string;
  children: ReactNode;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 800px)");
    const sync = () => {
      if (!detailsRef.current) return;
      detailsRef.current.open = !media.matches;
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return (
    <details ref={detailsRef} className={`sl-footer-section ${className}`} open>
      <summary><h2>{title}</h2></summary>
      <div className="sl-footer-section-body">{children}</div>
    </details>
  );
}

export function MarketingShell({ children, cinematic = false }: { children: ReactNode; cinematic?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [hoverNav, setHoverNav] = useState(false);
  const navigation = useRef<HTMLDivElement>(null);
  const mobileNavBody = useRef<HTMLDivElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeMenus = useCallback(() => {
    setOpenGroup(null);
    setMobileOpen(false);
  }, []);

  const navigateFromMenu = useCallback(() => {
    setOpenGroup(null);
    setMobileOpen(false);
  }, []);

  const openOnHover = useCallback((label: string) => {
    if (!hoverNav) return;
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    setOpenGroup(label);
  }, [hoverNav]);

  const scheduleHoverClose = useCallback(() => {
    if (!hoverNav) return;
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    hoverCloseTimer.current = setTimeout(() => setOpenGroup(null), 120);
  }, [hoverNav]);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (min-width: 901px)");
    const sync = () => setHoverNav(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const syncNavTop = () => {
      header.style.setProperty("--sl-mobile-nav-top", `${header.offsetHeight}px`);
    };
    syncNavTop();
    const observer = new ResizeObserver(syncNavTop);
    observer.observe(header);
    window.addEventListener("resize", syncNavTop);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncNavTop);
    };
  }, []);

  useEffect(() => {
    const closeFromEnquiry = () => closeMenus();
    window.addEventListener("sl:close-nav", closeFromEnquiry);
    return () => window.removeEventListener("sl:close-nav", closeFromEnquiry);
  }, [closeMenus]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 800px)");
    if (!mobileOpen || !media.matches) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobileNavBody.current?.scrollTo({ top: 0 });
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen || !openGroup) return;
    const media = window.matchMedia("(max-width: 800px)");
    if (!media.matches) return;
    const activeGroup = navigation.current?.querySelector<HTMLElement>(`.sl-nav-group[data-open="true"]`);
    activeGroup?.scrollIntoView({ block: "nearest" });
  }, [mobileOpen, openGroup]);

  useEffect(() => {
    function close(event: Event) {
      if (!(event.target instanceof Node)) return;
      const activeGroup = navigation.current?.querySelector('.sl-nav-group[data-open="true"]');
      if (!activeGroup?.contains(event.target)) setOpenGroup(null);
      if (!navigation.current?.contains(event.target) && !menuToggle.current?.contains(event.target)) setMobileOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const trigger = navigation.current?.querySelector<HTMLButtonElement>(
          '.sl-nav-group[data-open="true"] > button, .sl-nav-group[data-open="true"] .sl-nav-group-trigger > button',
        );
        if (trigger) {
          setOpenGroup(null);
          trigger.focus();
        } else if (menuToggle.current?.getAttribute("aria-expanded") === "true") {
          setMobileOpen(false);
          menuToggle.current.focus();
        }
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
      if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    };
  }, []);

  return <MotionRoot cinematic={cinematic}>
    <Link className="sl-skip" href="#main-content">Skip to content</Link>
    <header ref={headerRef} className={`sl-header${mobileOpen ? " is-menu-open" : ""}`}>
      <nav className="sl-container sl-nav" aria-label="Primary navigation">
        <div className="sl-nav-bar">
          <Brand />
          <button ref={menuToggle} className="sl-menu-toggle" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="sl-primary-links" onClick={() => { setMobileOpen(value => !value); setOpenGroup(null); }}><span>{mobileOpen ? "Close" : "Menu"}</span><b aria-hidden="true">{mobileOpen ? "−" : "+"}</b></button>
        </div>
        <div ref={navigation} className={`sl-nav-links${mobileOpen ? " is-open" : ""}`} id="sl-primary-links">
          <div ref={mobileNavBody} className="sl-mobile-nav-body">
            {primaryNavMenus.map(menu => {
              const isOpen = openGroup === menu.label;
              return <div className="sl-nav-group" data-open={isOpen} key={menu.label} onMouseEnter={() => openOnHover(menu.label)} onMouseLeave={scheduleHoverClose}>
                <NavMenuTrigger
                  menu={menu}
                  isOpen={isOpen}
                  onToggle={() => setOpenGroup(value => value === menu.label ? null : menu.label)}
                  onNavigate={navigateFromMenu}
                />
                {isOpen && <div className="sl-mobile-nav-panel" onMouseEnter={() => openOnHover(menu.label)} onMouseLeave={scheduleHoverClose}><NavMegaPanel menu={menu} onNavigate={navigateFromMenu} /></div>}
              </div>;
            })}
          </div>
          <div className="sl-mobile-nav-foot">
            <Link className="sl-button sl-button-yellow sl-nav-contact" href="/find-freight" onClick={closeMenus}>Find freight <Arrow diagonal /></Link>
          </div>
        </div>
      </nav>
      <button type="button" className="sl-nav-scrim" aria-label="Close navigation" hidden={!mobileOpen} onClick={closeMenus} />
    </header>{children}
    <footer className="sl-footer"><div className="sl-container">
      <div className="sl-footer-grid">
        <div className="sl-footer-brand">
          <Brand light />
          <div className="sl-footer-brand-body">
            <p>Connecting freight, technology and people across India.</p>
            <div className="sl-footer-social">
              {footerSocialLinks.map(item => <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`ShunLink on ${item.label}`}><FooterSocialIcon network={item.label} /></a>)}
            </div>
          </div>
        </div>
        <FooterSection title="Products" className="sl-footer-products">
          {footerProductLinks.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </FooterSection>
        <FooterSection title="Platform & Services" className="sl-footer-platform">
          {footerPlatformGroups.map(group => <FooterPlatformGroup key={group.title} group={group} />)}
        </FooterSection>
        <FooterSection title="Partner With Us" className="sl-footer-partner">
          {footerPartnerLinks.map(item => <Link key={`${item.href}-${item.label}`} href={item.href}>{item.label}</Link>)}
        </FooterSection>
        <FooterSection title="Company" className="sl-footer-company">
          {footerCompanyLinks.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </FooterSection>
        <div className="sl-footer-motto" aria-hidden="true">
          <svg className="sl-footer-motto-mark" viewBox="0 0 120 120" fill="none"><path d="M18 98 60 18l42 80H18Z" stroke="currentColor" strokeWidth="2" opacity=".35" /><path d="M42 72h36L60 38 42 72Z" fill="currentColor" opacity=".12" /></svg>
          <p><span>EVERY MOVE.</span><span>CONNECTED.</span></p>
        </div>
      </div>
      <div className="sl-footer-bottom">
        <span>© {new Date().getFullYear()} ShunLink. All rights reserved.</span>
        <div className="sl-footer-legal">
          <Link href="/privacy">Privacy Policy</Link>
          <span aria-hidden="true">|</span>
          <Link href="/terms">Terms of Use</Link>
          <span aria-hidden="true">|</span>
          <Link href="/sitemap.xml">Sitemap</Link>
        </div>
      </div>
    </div></footer>
  </MotionRoot>;
}

export function Eyebrow({ children }: { children: ReactNode }) { return <span className="sl-eyebrow"><i />{children}</span>; }

export function FreightGraphic({ variant = "truck" }: { variant?: string }) {
  if (variant === "warehouse") return <svg className="sl-freight-graphic" viewBox="0 0 600 370" fill="none" aria-hidden="true"><path d="m50 260 250-120 250 120-250 110Z" fill="#181818" opacity=".07"/><path d="m100 160 190-95 210 105-190 95Z" fill="#ffd33d"/><path d="M100 160v123l210 85V265Z" fill="#edaa58"/><path d="m310 265 190-95v120l-190 78Z" fill="#191919"/><path d="m90 154 205-103 214 107-14 20-204-99-188 93Z" fill="#242424"/><path d="m143 211 39 16v74l-39-16Zm75 30 39 16v73l-39-16Z" fill="#fff1da"/>{[0,1,2].map(i => <g key={i} transform={`translate(${350+i*44} ${250-i*21})`}><path d="m0 0 26-13v62L0 62Z" fill="#ffdc90"/><path d="m0 18 26-13m-26 33 26-13" stroke="#171717" strokeWidth="2"/></g>)}<path d="m320 55 20-10 20 10-20 10ZM340 65v35m-20-45v35l20 10 20-10V55" stroke="#111" strokeWidth="2"/></svg>;
  if (variant === "parcel") return <svg className="sl-freight-graphic" viewBox="0 0 600 370" fill="none" aria-hidden="true"><ellipse cx="304" cy="312" rx="206" ry="35" fill="#161616" opacity=".07"/>{[[130,175,1],[300,145,1.25],[265,52,.8]].map(([x,y,s],i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="m0 40 75-40 95 46-74 41Z" fill={i===1?"#ffd33d":"#ffe1bb"}/><path d="M0 40v86l96 47V87Z" fill={i===1?"#e6b826":"#edb774"}/><path d="m96 87 74-41v87l-74 40Z" fill="#222"/><path d="m28 25 94 48 21-12L48 14Z" fill="#fff8e9"/><path d="m16 79 39 18m-39-5 25 12" stroke="#232323" strokeWidth="3"/></g>)}<path className="sl-dash-line" d="M40 115h125m-98 26h65m320 91h113m-79 30h50" stroke="#222" strokeWidth="3" strokeDasharray="25 12"/></svg>;
  return <svg className="sl-freight-graphic" viewBox="0 0 600 370" fill="none" aria-hidden="true"><ellipse cx="311" cy="303" rx="235" ry="30" fill="#111" opacity=".09"/><path d="m189 125 233-49 96 62-233 57Z" fill="#ffe77f"/><path d="M189 125v119l96 61V195Z" fill="#eebd24"/><path d="m285 195 233-57v119l-233 48Z" fill="#ffd33d"/>{Array.from({length:13},(_,i)=><path key={i} d={`m${300+i*16} ${194-i*3.9}v99`} stroke="#161616" opacity=".13" strokeWidth="2"/>)}<path d="m93 203 90-25 60 53v75l-92 20-65-40Z" fill="#fffdf6"/><path d="m183 178 60 53v75l-56-46Z" fill="#ddd9cf"/><path d="m104 211 65-18 6 49-75 16Z" fill="#202321"/><path d="m190 199 37 34v21l-38-28Z" fill="#373a35"/><path d="m95 282 69-15m-68 25 66-15" stroke="#171717" strokeWidth="5"/><path d="m148 300 10-2v15l-10 2Z" fill="#ffd33d"/>{[[196,294],[304,296],[460,261],[492,254]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx="15" ry="24" fill="#111" transform={`rotate(12 ${x} ${y})`}/><ellipse cx={x} cy={y} rx="7" ry="13" fill="#7b7b72"/></g>)}<path className="sl-dash-line" d="m45 318 65-14m244 23 179-39" stroke="#161616" strokeWidth="2" strokeDasharray="22 13"/></svg>;
}
