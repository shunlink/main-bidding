export function GET() {
  return new Response("User-agent: *\nAllow: /\nDisallow: /ops\nDisallow: /tms\nDisallow: /team\nDisallow: /mail\nDisallow: /api/\nDisallow: /track/\nSitemap: https://shunlink.in/sitemap.xml\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
