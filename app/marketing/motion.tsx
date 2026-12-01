"use client";

import { createContext, ReactNode, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";

const MotionContext = createContext({ paused: false, reduced: false, toggle: () => {} });
const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
export function useMarketingMotion() { return useContext(MotionContext); }

export function MotionRoot({ children, cinematic = false }: { children: ReactNode; cinematic?: boolean }) {
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedQuery).matches, () => false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const surface = root.current;
    if (!surface || !cinematic || !("IntersectionObserver" in window)) return;
    // No scroll hijacking or per-frame React updates. Content remains visible without JS.
    const scenes = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.setAttribute("data-in-view", String(entry.isIntersecting)));
    }, { rootMargin: "120px" });
    surface.querySelectorAll(".sl-motion-scene").forEach(element => scenes.observe(element));
    const reveals = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.setAttribute("data-revealed", "true"); reveals.unobserve(entry.target); }
      });
    }, { threshold: .08 });
    surface.querySelectorAll("[data-reveal]").forEach(element => {
      if (element.getBoundingClientRect().top > window.innerHeight) element.setAttribute("data-revealed", "false");
      reveals.observe(element);
    });
    function visibility() { surface?.setAttribute("data-background", String(document.hidden)); }
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => { scenes.disconnect(); reveals.disconnect(); document.removeEventListener("visibilitychange", visibility); };
  }, [cinematic]);
  return <MotionContext.Provider value={{ paused, reduced, toggle: () => setPaused(value => !value) }}>
    <div ref={root} className={`sl-site${cinematic ? " sl-cinematic" : ""}`} data-motion={paused || reduced ? "paused" : "running"}>{children}</div>
  </MotionContext.Provider>;
}

export function MotionControl() {
  const { paused, reduced, toggle } = useMarketingMotion();
  if (reduced) return <span className="sl-motion-preference">Reduced motion enabled</span>;
  return <button className="sl-motion-control" type="button" onClick={toggle} aria-pressed={paused}>
    <svg viewBox="0 0 20 20" aria-hidden="true">{paused ? <path d="m6 3 11 7-11 7Z" fill="currentColor" /> : <path d="M6 3v14M14 3v14" stroke="currentColor" strokeWidth="3" />}</svg>
    {paused ? "Resume motion" : "Pause motion"}
  </button>;
}
