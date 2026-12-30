import { format } from "date-fns";
import { getBlogSlug } from "../../lib/blogSlug.js";

const DEFAULT_COVER_IMAGE =
  "https://res.cloudinary.com/dhf36t4vw/image/upload/v1794806547/dholera/images/dholera-expressway-land-2026-corridor-cover-nov16.jpg";

function resolveSiteBaseUrl() {
  const envValue =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.dholeraplatform.com/api";
  const trimmed = envValue.startsWith("http")
    ? envValue.replace(/\/+$/, "")
    : "https://api.dholeraplatform.com/api";
  return trimmed.replace(/\/api$/, "");
}

export const FALLBACK_MARKET_GUIDES = [
  {
    id: "fallback-dholera-blogs",
    title: "Latest Dholera SIR Market News & TP Zone Updates",
    href: "/blogs",
    category: "Market Intelligence",
    dateLabel: "Updated Weekly",
    excerpt:
      "Track verified Dholera SIR news, TP1-TP6 infrastructure milestones, semiconductor corridor updates, and plot price movements.",
    imageUrl: DEFAULT_COVER_IMAGE,
    isFallback: true,
  },
  {
    id: "fallback-investment-guide",
    title: "Dholera Plot Buyer Checklist: 7/12, Collector NA & Jantri Guide",
    href: "/investment-guide",
    category: "Buyer Due Diligence",
    dateLabel: "2026 Edition",
    excerpt:
      "Step-by-step verification checklist covering 7/12 extract, Form-F, Collector NA orders, Jantri rates, and DSIRDA zoning rules.",
    imageUrl: "/images/dholera-smart-city-residential-tp-2026.jpg",
    isFallback: true,
  },
  {
    id: "fallback-ultimate-guide-2026",
    title: "Dholera SIR Investment & Price Guide 2026: TP1 to TP6 Outlook",
    href: "/blogs/dholera-sir-ultimate-investment-destination-2026",
    category: "Price & Rate Guide",
    dateLabel: "2026 Guide",
    excerpt:
      "Compare TP1-TP6 zone rates, Activation Area pricing, resale liquidity drivers, and expressway-airport growth corridors.",
    imageUrl: "/images/airportVision.webp",
    isFallback: true,
  },
];

const HIGH_PRIORITY_PATTERNS = [
  /\bprice\b/i,
  /\bprices\b/i,
  /\brate\b/i,
  /\brates\b/i,
  /\btp\s*[-–]?\s*[1-6]\b/i,
  /\bchecklist\b/i,
  /7\/12/,
  /\bjantri\b/i,
  /\bresale\b/i,
];

const MEDIUM_PRIORITY_PATTERNS = [
  /\bmarket\b/i,
  /\bplot\b/i,
  /\bplots\b/i,
  /\binvestment\b/i,
  /\bguide\b/i,
  /\btp\b/i,
  /\bvaluation\b/i,
  /\bsq\.?\s*yd\b/i,
];

function stripHtmlAndMarkdown(raw = "") {
  if (!raw) return "";
  return String(raw)
    .replace(/<[^>]*>/g, " ")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\|[^\n]+\|/g, " ")
    .replace(/#{1,6}\s+/g, " ")
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function buildExcerpt(update) {
  const raw = update?.seoDescription || stripHtmlAndMarkdown(update?.content || "");
  if (!raw) return "";
  if (raw.length <= 120) return raw;
  return `${raw.slice(0, 117).trim()}...`;
}

function resolveGuideImage(update) {
  const siteBase = resolveSiteBaseUrl();
  const rawUrl = update?.imageUrl;
  let imgSrc = null;

  if (rawUrl && typeof rawUrl === "string") {
    if (rawUrl.startsWith("http")) {
      imgSrc = rawUrl;
    } else if (rawUrl.startsWith("/uploads/")) {
      imgSrc = `${siteBase}${rawUrl}`;
    } else if (rawUrl.startsWith("/")) {
      imgSrc = rawUrl;
    }
  }

  if (!imgSrc || imgSrc.includes("dholerahub.com")) {
    const match = typeof update?.content === "string"
      ? update.content.match(/<img[^>]+src=["']([^"']+)["']/i)
      : null;
    if (match && match[1] && !match[1].includes("dholerahub.com")) {
      imgSrc = match[1].startsWith("/uploads/") ? `${siteBase}${match[1]}` : match[1];
    } else {
      imgSrc = DEFAULT_COVER_IMAGE;
    }
  }

  return imgSrc;
}

function formatGuideDate(update) {
  const rawDate = update?.publishedAt || update?.createdAt;
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";
  try {
    return format(parsed, "MMM d, yyyy");
  } catch {
    return "";
  }
}

function getPublishedTimestamp(update) {
  const rawDate = update?.publishedAt || update?.createdAt;
  if (!rawDate) return 0;
  const ts = new Date(rawDate).getTime();
  return Number.isFinite(ts) ? ts : 0;
}

function scoreMarketGuide(update) {
  const titleText = `${update?.seoTitle || ""} ${update?.title || ""}`;
  const metaText = `${update?.tags || ""} ${update?.category || ""} ${update?.seoDescription || ""}`;
  const bodySnippet = stripHtmlAndMarkdown(update?.content || "").slice(0, 800);
  const fullText = `${titleText} ${metaText} ${bodySnippet}`;

  let score = 0;

  for (const pattern of HIGH_PRIORITY_PATTERNS) {
    if (pattern.test(titleText)) score += 6;
    else if (pattern.test(metaText)) score += 4;
    else if (pattern.test(fullText)) score += 2;
  }

  for (const pattern of MEDIUM_PRIORITY_PATTERNS) {
    if (pattern.test(titleText)) score += 3;
    else if (pattern.test(metaText)) score += 2;
    else if (pattern.test(fullText)) score += 1;
  }

  const categoryLower = String(update?.category || "").toLowerCase();
  if (categoryLower.includes("invest") || categoryLower.includes("price") || categoryLower.includes("market")) {
    score += 3;
  }

  return score;
}

export function selectMarketPriceGuides(updates, limit = 3, lang = "en") {
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 3;
  const normalizedLang = lang === "hi" || lang === "gu" ? lang : "en";

  if (!Array.isArray(updates) || updates.length === 0) {
    return FALLBACK_MARKET_GUIDES.slice(0, safeLimit);
  }

  const nonExclusive = updates.filter(
    (item) => item && typeof item === "object" && !item.isExclusive
  );

  if (nonExclusive.length === 0) {
    return FALLBACK_MARKET_GUIDES.slice(0, safeLimit);
  }

  const langMatched = nonExclusive.filter((item) => {
    if (normalizedLang === "en") {
      return !item.lang || item.lang === "en";
    }
    return item.lang === normalizedLang || Boolean(item.original_title);
  });

  const pool =
    langMatched.length > 0
      ? langMatched
      : nonExclusive.filter((item) => !item.lang || item.lang === "en");

  if (pool.length === 0) {
    return FALLBACK_MARKET_GUIDES.slice(0, safeLimit);
  }

  const ranked = pool
    .map((item) => ({
      item,
      score: scoreMarketGuide(item),
      publishedTs: getPublishedTimestamp(item),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.publishedTs !== a.publishedTs) return b.publishedTs - a.publishedTs;
      return (Number(b.item.id) || 0) - (Number(a.item.id) || 0);
    })
    .slice(0, safeLimit)
    .map(({ item }) => {
      const slug = getBlogSlug(item);
      const itemLang =
        item.lang && (item.lang === "hi" || item.lang === "gu")
          ? item.lang
          : normalizedLang;
      const href = slug
        ? itemLang !== "en"
          ? `/${itemLang}/blogs/${slug}`
          : `/blogs/${slug}`
        : "/blogs";

      const hasTranslation = Boolean(
        normalizedLang !== "en" && item.original_title
      );
      const title = hasTranslation
        ? item.title
        : item.seoTitle || item.title || "Dholera SIR Market Guide";

      return {
        id: item.id || slug || title,
        title,
        href,
        category: (item.category || "Market Guide").split(",")[0].trim(),
        dateLabel: formatGuideDate(item),
        excerpt: buildExcerpt(item),
        imageUrl: resolveGuideImage(item),
        isFallback: false,
      };
    });

  return ranked.length > 0 ? ranked : FALLBACK_MARKET_GUIDES.slice(0, safeLimit);
}
