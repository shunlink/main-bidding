export type LogisticsTriviaCategoryTone =
  | "policy"
  | "infrastructure"
  | "multimodal"
  | "digital";

/** article = read-only content; interactive = future trivia Q&A from API */
export type LogisticsTriviaContentKind = "article" | "interactive";

export type LogisticsTriviaAnswerOption = {
  id: string;
  label: string;
};

export type LogisticsTriviaItem = {
  slug: string;
  kind: LogisticsTriviaContentKind;
  category: string;
  categoryTone: LogisticsTriviaCategoryTone;
  title: string;
  publishedAt: string;
  readMinutes: number;
  imageUrl: string;
  href: string;
  /** Used when kind is interactive (future CMS trivia). */
  question?: string;
  answers?: LogisticsTriviaAnswerOption[];
  correctAnswerId?: string;
};

type CmsTriviaItem = {
  slug?: string;
  kind?: string;
  category?: string;
  categoryTone?: string;
  title?: string;
  publishedAt?: string;
  readMinutes?: number;
  imageUrl?: string;
  image?: string;
  href?: string;
  url?: string;
  question?: string;
  answers?: LogisticsTriviaAnswerOption[];
  correctAnswerId?: string;
};

const defaultLogisticsTriviaItems: LogisticsTriviaItem[] = [
  {
    slug: "pm-gati-shakti-logistics",
    kind: "article",
    category: "POLICY",
    categoryTone: "policy",
    title: "What is PM Gati Shakti and why does it matter for logistics?",
    publishedAt: "2025-01-12",
    readMinutes: 5,
    href: "/company/logistics-trivia/#pm-gati-shakti-logistics",
    imageUrl: "/brand/trivia-article-gati-shakti.webp",
  },
  {
    slug: "understanding-mmlps-india",
    kind: "article",
    category: "INFRASTRUCTURE",
    categoryTone: "infrastructure",
    title: "Understanding Multi Modal Logistics Parks (MMLPs) in India",
    publishedAt: "2025-02-28",
    readMinutes: 6,
    href: "/company/logistics-trivia/#understanding-mmlps-india",
    imageUrl: "/brand/trivia-article-mmlp.webp",
  },
  {
    slug: "road-rail-ports-airports",
    kind: "article",
    category: "MULTIMODAL",
    categoryTone: "multimodal",
    title: "How road, rail, ports and airports work together",
    publishedAt: "2025-03-18",
    readMinutes: 5,
    href: "/company/logistics-trivia/#road-rail-ports-airports",
    imageUrl: "/brand/trivia-article-multimodal.webp",
  },
  {
    slug: "technology-transforming-logistics",
    kind: "article",
    category: "DIGITAL",
    categoryTone: "digital",
    title: "The role of technology in transforming India's logistics sector",
    publishedAt: "2025-03-22",
    readMinutes: 4,
    href: "/company/logistics-trivia/#technology-transforming-logistics",
    imageUrl: "/brand/trivia-article-digital.webp",
  },
];

function parseKind(value: string | undefined): LogisticsTriviaContentKind {
  return value === "interactive" ? "interactive" : "article";
}

function parseTone(
  value: string | undefined,
  fallback: LogisticsTriviaCategoryTone,
): LogisticsTriviaCategoryTone {
  if (
    value === "policy" ||
    value === "infrastructure" ||
    value === "multimodal" ||
    value === "digital"
  ) {
    return value;
  }
  return fallback;
}

function normalizeItem(raw: CmsTriviaItem, index: number): LogisticsTriviaItem | null {
  const title = raw.title?.trim() || raw.question?.trim();
  const href = (raw.href || raw.url)?.trim();
  if (!title) return null;

  const fallback = defaultLogisticsTriviaItems[index];
  const kind = parseKind(raw.kind?.trim());

  return {
    slug: raw.slug?.trim() || fallback?.slug || `trivia-${index + 1}`,
    kind,
    category: raw.category?.trim() || fallback?.category || "LOGISTICS",
    categoryTone: parseTone(raw.categoryTone?.trim(), fallback?.categoryTone || "policy"),
    title,
    publishedAt:
      raw.publishedAt?.trim() ||
      fallback?.publishedAt ||
      new Date().toISOString().slice(0, 10),
    readMinutes: raw.readMinutes ?? fallback?.readMinutes ?? 5,
    href: href || fallback?.href || "#latest-articles",
    imageUrl:
      raw.imageUrl?.trim() ||
      raw.image?.trim() ||
      fallback?.imageUrl ||
      "/brand/trivia-article-gati-shakti.webp",
    question: raw.question?.trim(),
    answers: Array.isArray(raw.answers) ? raw.answers : undefined,
    correctAnswerId: raw.correctAnswerId?.trim(),
  };
}

function normalizeItems(payload: unknown): LogisticsTriviaItem[] {
  const items = Array.isArray(payload)
    ? payload
    : payload &&
        typeof payload === "object" &&
        Array.isArray((payload as { items?: CmsTriviaItem[] }).items)
      ? (payload as { items: CmsTriviaItem[] }).items
      : payload &&
          typeof payload === "object" &&
          Array.isArray((payload as { articles?: CmsTriviaItem[] }).articles)
        ? (payload as { articles: CmsTriviaItem[] }).articles
        : [];

  const normalized = items
    .map((item, index) => normalizeItem(item, index))
    .filter((item): item is LogisticsTriviaItem => item !== null);

  return normalized.length > 0 ? normalized.slice(0, 24) : defaultLogisticsTriviaItems;
}

/** Items that should render as listing cards (articles now; interactive cards until detail UI ships). */
export function logisticsTriviaCardItems(items: LogisticsTriviaItem[]) {
  return items.filter((item) => item.title && item.imageUrl);
}

export function formatLogisticsTriviaDate(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export async function fetchLogisticsTriviaItems(): Promise<LogisticsTriviaItem[]> {
  const url = process.env.CMS_LOGISTICS_TRIVIA_URL?.trim();
  if (!url) return defaultLogisticsTriviaItems;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!response.ok) return defaultLogisticsTriviaItems;
    const payload = (await response.json()) as unknown;
    return normalizeItems(payload);
  } catch {
    return defaultLogisticsTriviaItems;
  }
}

export function logisticsTriviaViewAllHref() {
  return process.env.CMS_LOGISTICS_TRIVIA_ALL_URL?.trim() || "#latest-articles";
}

export { defaultLogisticsTriviaItems };
