import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { marketingPages } from "../marketing/content";
import MarketingDetail from "../marketing/detail";
import { fetchMediaStories } from "../marketing/media-stories";
import { fetchLogisticsTriviaItems } from "../marketing/logistics-trivia-articles";
import { PublicGoogleTag } from "../marketing/google-tag";
import { publicMetadata, PublicStructuredData } from "../marketing/seo";

type Props = { params: Promise<{ slug: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = marketingPages.find(item => item.slug === slug.join("/"));
  if (!page) return { title: "Page not found | SHUN LINK", robots: { index: false, follow: false } };
  return publicMetadata(page);
}

export default async function ContentPage({ params }: Props) {
  const { slug } = await params;
  const page = marketingPages.find(item => item.slug === slug.join("/"));
  if (!page) notFound();
  const mediaStories =
    page.slug === "company/media" ? await fetchMediaStories() : undefined;
  const logisticsTriviaItems =
    page.slug === "company/logistics-trivia"
      ? await fetchLogisticsTriviaItems()
      : undefined;
  return (
    <>
      <PublicGoogleTag pathname={`/${page.slug}`} />
      <PublicStructuredData page={page} />
      <MarketingDetail
        page={page}
        mediaStories={mediaStories}
        logisticsTriviaItems={logisticsTriviaItems}
      />
    </>
  );
}
