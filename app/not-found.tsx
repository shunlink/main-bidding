import { MarketingLink as Link } from "./marketing/link";

import { Arrow, MarketingShell } from "./marketing/chrome";

export default function NotFound() {
  return <MarketingShell><main id="main-content" className="sl-section sl-container"><span className="sl-eyebrow">404 / A DIFFERENT ROUTE</span><h1>This page is off the map.</h1><p>The address may have changed. Let’s get you back to the right place.</p><Link className="sl-button sl-button-black" href="/">Back to SHUN LINK <Arrow /></Link></main></MarketingShell>;
}
