import { headers } from "next/headers";

const measurementId = "G-ZPLEP6F6DS";
const publicHosts = new Set(["shunlink.in", "www.shunlink.in"]);

/** Only the public home/content server routes include this component.
 * Native document navigation gives each public page one Google config call. */
export async function PublicGoogleTag({ pathname }: { pathname: string }) {
  const requestHeaders = await headers();
  const host = (requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "").toLowerCase();
  // Preview traffic and employee subdomains must not enter the public property.
  if (!publicHosts.has(host)) return null;

  let referrer = "";
  try {
    // Referrer paths can contain private tracking tokens; retain only the origin.
    const url = new URL(requestHeaders.get("referer") || "");
    if (url.protocol === "https:" || url.protocol === "http:") referrer = url.origin;
  } catch { /* Missing or malformed referrers are omitted. */ }

  const config = JSON.stringify({
    page_location: `https://${host}${pathname}`,
    page_referrer: referrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  }).replace(/</g, "\\u003c");

  return <>
    <script async src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} />
    <script id="shunlink-google-tag-config" dangerouslySetInnerHTML={{ __html: `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId}', ${config});
` }} />
  </>;
}
