"use client";

import { useEffect, useState } from "react";

/**
 * Responsive breakpoint hook. Uses `useEffect` instead of `useSyncExternalStore`
 * so older Safari / WebKit builds that lack `MediaQueryList.addEventListener`
 * or mishandle external-store hydration do not throw on the client.
 */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const [matches, setMatches] = useState(defaultValue);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(query);
    } catch {
      return;
    }

    const update = () => setMatches(mql.matches);
    update();

    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
      return () => mql.removeEventListener("change", update);
    }

    mql.addListener(update);
    return () => mql.removeListener(update);
  }, [query]);

  return matches;
}