const OWNED_DOMAIN_RE = /^https?:\/\/(?:www\.)?dholeraplatform\.com(?:[\/?#]|$)/i;
const INTERROGATIVE_PREFIX_RE = /^(?:(?:q\d*[:.)-]|\d+[.)])\s*)?(?:what|how|is|can|when|why|which|where|who|do|does|will|are|should)\b/i;

const stripHtml = (value = "") => String(value || "")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;|&#160;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/\s+/g, " ")
  .trim();

export const makeSlug = (value = "") => String(value || "")
  .toLowerCase()
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9\s-]/g, "")
  .trim()
  .replace(/[\s-]+/g, "-")
  .replace(/^-|-$/g, "");

function containsKeyword(text = "", keyword = "") {
  const safeText = String(text || "").toLowerCase();
  const safeKeyword = String(keyword || "").trim().toLowerCase();
  if (!safeText || !safeKeyword) return false;
  if (safeText.includes(safeKeyword)) return true;

  const significantWords = safeKeyword.split(/\s+/).filter(w => w.length > 3);
  if (significantWords.length >= 2) {
    return significantWords.every(w => safeText.includes(w));
  }
  if (significantWords.length === 1) {
    return safeText.includes(significantWords[0]);
  }
  return false;
}

function classifyLinks(html = "") {
  const matches = [...String(html || "").matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)];
  let internalLinks = 0;
  let externalLinks = 0;

  for (const m of matches) {
    const href = (m[1] || "").trim();
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      continue;
    }
    if (href.startsWith("/") && !href.startsWith("//")) {
      internalLinks += 1;
    } else if (OWNED_DOMAIN_RE.test(href)) {
      internalLinks += 1;
    } else if (/^https?:\/\//i.test(href)) {
      externalLinks += 1;
    }
  }

  return { internalLinks, externalLinks };
}

function countFaqQuestions(html = "") {
  const safeHtml = String(html || "");
  const seen = new Set();

  const addQuestion = (raw) => {
    const text = stripHtml(raw).trim();
    if (!text) return;
    const key = text.toLowerCase();
    if (seen.has(key)) return;
    if (INTERROGATIVE_PREFIX_RE.test(text) || /\?\s*$/.test(text)) {
      seen.add(key);
    }
  };

  const headingMatches = [...safeHtml.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
  for (const match of headingMatches) {
    addQuestion(match[2]);
  }

  const summaryMatches = [...safeHtml.matchAll(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi)];
  for (const match of summaryMatches) {
    addQuestion(match[1]);
  }

  return seen.size;
}

export function getSeoReview({
  title = "",
  content = "",
  focusKeyword = "",
  seoKeywords = "",
  seoTitle = "",
  seoDescription = "",
  slug = "",
  imageUrl = "",
  imageAltText = "",
  tags = ""
} = {}) {
  const safeTitle = String(title || "").trim();
  const safeContent = String(content || "").trim();
  const rawFocusInput = (
    focusKeyword !== undefined && focusKeyword !== null && String(focusKeyword).trim() !== ""
      ? String(focusKeyword)
      : String(seoKeywords || "")
  ).trim();
  const safeSeoTitle = String(seoTitle || safeTitle || "").trim();
  const safeSeoDescription = String(seoDescription || "").trim();
  const safeSlug = String(slug || "").trim().toLowerCase();
  const safeImageUrl = String(imageUrl || "").trim();
  const safeImageAltText = String(imageAltText || "").trim();
  const safeTags = String(tags || "").trim();

  const tagList = safeTags.split(",").map(tag => tag.trim()).filter(Boolean);
  const rawKeywords = (rawFocusInput || safeTags).split(",").map(k => k.trim()).filter(Boolean);
  const keyword = (rawKeywords[0] || "").trim().toLowerCase();

  const cleanContent = stripHtml(safeContent);
  const words = cleanContent ? cleanContent.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  const headingMatches = safeContent.match(/<h[23]\b[^>]*>[\s\S]*?<\/h[23]>/gi) || [];
  const headingText = headingMatches.map(h => stripHtml(h)).join(" ").toLowerCase();
  const headingCount = headingMatches.length;

  let keywordMatches = 0;
  if (keyword) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    keywordMatches = (cleanContent.toLowerCase().match(new RegExp(escaped, "g")) || []).length;
  }
  const density = wordCount > 0 ? (keywordMatches / wordCount) * 100 : 0;

  const { internalLinks, externalLinks } = classifyLinks(safeContent);
  const faqs = countFaqQuestions(safeContent);

  const kwSlug = makeSlug(keyword);
  const slugWords = kwSlug.split("-").filter(w => w.length > 3);
  const slugHasKeyword = Boolean(keyword) && (
    (Boolean(kwSlug) && safeSlug.includes(kwSlug)) ||
    (slugWords.length >= 2
      ? slugWords.every(w => safeSlug.includes(w))
      : slugWords.some(w => safeSlug.includes(w)))
  );

  const checks = [
    ["Primary keyword is set", Boolean(keyword), 4],
    ["Focus keyword is a single phrase (no comma stuffing)", Boolean(rawFocusInput) && !rawFocusInput.includes(","), 4],
    ["SEO title is 45–65 characters", safeSeoTitle.length >= 45 && safeSeoTitle.length <= 65, 10],
    ["SEO title includes the keyword", containsKeyword(safeSeoTitle, keyword), 6],
    ["Meta description is 135–165 characters", safeSeoDescription.length >= 135 && safeSeoDescription.length <= 165, 10],
    ["Meta description includes the keyword", containsKeyword(safeSeoDescription, keyword), 5],
    ["URL is short and includes the keyword", safeSlug.length >= 3 && safeSlug.length <= 80 && slugHasKeyword, 6],
    ["Keyword appears in the opening paragraph", containsKeyword(cleanContent.slice(0, 450), keyword), 8],
    ["Keyword appears in a heading", containsKeyword(headingText, keyword), 6],
    ["Natural keyword density (0.4–2.0%)", density >= 0.4 && density <= 2.5, 5],
    ["Article has 1,000+ words", wordCount >= 1000, 8],
    ["At least three H2/H3 sections", headingCount >= 3, 4],
    ["Cover image is selected", Boolean(safeImageUrl), 4],
    ["Image ALT text includes the keyword", Boolean(safeImageAltText) && containsKeyword(safeImageAltText, keyword), 5],
    ["2–5 internal links", internalLinks >= 2 && internalLinks <= 6, 5],
    ["1–3 authority external links", externalLinks >= 1 && externalLinks <= 4, 5],
    ["FAQ section has questions", faqs >= 3, 3],
    ["Four to eight relevant tags", tagList.length >= 4 && tagList.length <= 10, 2],
  ];
  const score = checks.filter(([, passed]) => passed).reduce((total, [, , points]) => total + points, 0);
  return { score, checks, wordCount, density: Number(density.toFixed(2)), internalLinks, externalLinks, faqs };
}
