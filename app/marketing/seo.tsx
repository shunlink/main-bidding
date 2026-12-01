import type { Metadata } from "next";
import type { MarketingPage } from "./content";

const origin = "https://shunlink.in";
const image = { url: `${origin}/brand/shunlink-hero-cinematic.webp`, width: 1920, height: 1080, alt: "SHUN LINK connected logistics" };

export function publicMetadata(page?: MarketingPage): Metadata {
  const title = page
    ? `${page.seo?.title ?? page.label} | SHUN LINK`
    : "Freight Transport & Logistics Services | SHUN LINK";
  const description = page?.seo?.description ?? page?.intro ?? "Discuss full-truckload transport, freight requirements and logistics workflows with SHUN LINK. Request capacity or explore a transport-management walkthrough.";
  const url = page ? `${origin}/${page.slug}` : origin;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** Only describe the organisation and visible pages; no invented ratings,
 * service areas, prices or product availability. */
export function PublicStructuredData({ page }: { page?: MarketingPage }) {
  const url = page ? `${origin}/${page.slug}` : origin;
  const graph: Record<string, unknown>[] = page ? [
    {
      "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: origin },
        { "@type": "ListItem", position: 2, name: page.label, item: url },
      ],
    },
    {
      "@type": "WebPage", "@id": `${url}#webpage`, url, name: page.title,
      description: page.intro, inLanguage: "en-IN",
      isPartOf: { "@id": `${origin}/#website` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
  ] : [
    { "@type": "Organization", "@id": `${origin}/#organization`, name: "SHUN LINK", url: origin, email: "founder@shunlink.in" },
    { "@type": "WebSite", "@id": `${origin}/#website`, name: "SHUN LINK", url: origin, inLanguage: "en-IN", publisher: { "@id": `${origin}/#organization` } },
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
