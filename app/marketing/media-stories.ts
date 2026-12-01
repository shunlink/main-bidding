export type MediaStory = {
  slug: string;
  category: string;
  publication: string;
  title: string;
  publishedAt: string;
  href: string;
  imageUrl: string;
};

type CmsMediaStory = {
  slug?: string;
  category?: string;
  publication?: string;
  title?: string;
  publishedAt?: string;
  href?: string;
  url?: string;
  imageUrl?: string;
  image?: string;
};

const defaultMediaStories: MediaStory[] = [
  {
    slug: "connected-logistics-ecosystem",
    category: "INDUSTRY",
    publication: "Economic Times",
    title: "How ShunLink is building a more connected logistics ecosystem",
    publishedAt: "2025-01-12",
    href: "https://shunlink.in",
    imageUrl: "/brand/media-story-truck.webp",
  },
  {
    slug: "ai-transforming-logistics",
    category: "TECHNOLOGY",
    publication: "Logistics Insider",
    title: "The role of AI in transforming India's logistics sector",
    publishedAt: "2025-02-05",
    href: "https://shunlink.in",
    imageUrl: "/brand/media-story-port.webp",
  },
  {
    slug: "ai-powered-4pl-marketplace",
    category: "SHUNLINK",
    publication: "Business Today",
    title: "ShunLink's vision for an AI-powered 4PL marketplace",
    publishedAt: "2025-03-28",
    href: "https://shunlink.in",
    imageUrl: "/brand/media-story-panel.webp",
  },
];

function normalizeStory(raw: CmsMediaStory, index: number): MediaStory | null {
  const title = raw.title?.trim();
  const href = (raw.href || raw.url)?.trim();
  if (!title || !href) return null;

  const fallback = defaultMediaStories[index];
  return {
    slug: raw.slug?.trim() || fallback?.slug || `story-${index + 1}`,
    category: raw.category?.trim() || fallback?.category || "MEDIA",
    publication: raw.publication?.trim() || fallback?.publication || "Media",
    title,
    publishedAt: raw.publishedAt?.trim() || fallback?.publishedAt || new Date().toISOString().slice(0, 10),
    href,
    imageUrl: raw.imageUrl?.trim() || raw.image?.trim() || fallback?.imageUrl || "/brand/media-story-truck.webp",
  };
}

function normalizeStories(payload: unknown): MediaStory[] {
  const items = Array.isArray(payload)
    ? payload
    : payload &&
        typeof payload === "object" &&
        Array.isArray((payload as { stories?: CmsMediaStory[] }).stories)
      ? (payload as { stories: CmsMediaStory[] }).stories
      : [];

  const stories = items
    .map((item, index) => normalizeStory(item, index))
    .filter((item): item is MediaStory => item !== null);

  return stories.length > 0 ? stories.slice(0, 12) : defaultMediaStories;
}

export { defaultMediaStories };

export function formatMediaStoryDate(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate.toUpperCase();
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .replace(/,/g, "")
    .toUpperCase();
}

export async function fetchMediaStories(): Promise<MediaStory[]> {
  const url = process.env.CMS_MEDIA_STORIES_URL?.trim();
  if (!url) return defaultMediaStories;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!response.ok) return defaultMediaStories;
    const payload = (await response.json()) as unknown;
    return normalizeStories(payload);
  } catch {
    return defaultMediaStories;
  }
}

export function mediaStoriesViewAllHref() {
  return process.env.CMS_MEDIA_ALL_STORIES_URL?.trim() || "#media-stories";
}
