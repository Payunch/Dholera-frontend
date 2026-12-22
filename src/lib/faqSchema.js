/**
 * Dynamic FAQPage JSON-LD Schema Extractor
 * Automatically inspects HTML articles / blogs for question-and-answer pairs
 * and compiles official Google FAQPage rich structured data.
 */

function cleanText(html = "") {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanQuestion(raw = "") {
  return cleanText(raw).replace(/^Q(?:\d+)?\s*[:.\-]\s*/i, "").trim();
}

function cleanAnswer(raw = "") {
  return cleanText(raw).replace(/^A(?:\d+)?\s*[:.\-]\s*/i, "").trim();
}

const FAQ_HEADING_RE = /\b(?:faqs?|frequently\s+asked(?:\s+questions)?|questions)\b/i;

export function extractFaqSchema(content = "") {
  if (!content || typeof content !== "string") return null;

  const faqs = [];
  const seen = new Set();

  const pushFaq = (rawQ, rawA) => {
    const q = cleanQuestion(rawQ);
    const a = cleanAnswer(rawA);
    if (!q || !a) return;
    const key = q.toLowerCase();
    if (seen.has(key)) return;
    if (q.endsWith("?") || q.length > 8) {
      seen.add(key);
      faqs.push({ q, a });
    }
  };

  let match;

  // Pattern 1: Card-inset containers: <div ...card-inset...><h3...>(question)</h3><p...>(answer)</p>
  const cardInsetRegex =
    /<div[^>]*\bclass=["'][^"']*\bcard-inset\b[^"']*["'][^>]*>\s*<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  while ((match = cardInsetRegex.exec(content)) !== null) {
    pushFaq(match[1], match[2]);
  }

  // Pattern 2: bg-slate-50 + rounded-xl FAQ cards (class-order-agnostic, also used before transformFaqAccordions)
  const slateCardRegex =
    /<div[^>]*\bclass=["'](?=[^"']*\bbg-slate-50\b)(?=[^"']*\brounded-xl\b)[^"']*["'][^>]*>\s*<h3[^>]*>([\s\S]*?)<\/h3>\s*([\s\S]*?)<\/div>/gi;
  while ((match = slateCardRegex.exec(content)) !== null) {
    pushFaq(match[1], match[2]);
  }

  // Pattern 3: Interactive <details class="faq-accordion-item"> blocks
  const detailsRegex =
    /<details[^>]*\bclass=["'][^"']*\bfaq-accordion-item\b[^"']*["'][^>]*>[\s\S]*?<span[^>]*\bclass=["'][^"']*\bfaq-q-text\b[^"']*["'][^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/summary>\s*<div[^>]*\bclass=["'][^"']*\bfaq-accordion-body\b[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<\/details>/gi;
  while ((match = detailsRegex.exec(content)) !== null) {
    pushFaq(match[1], match[2]);
  }

  // Pattern 4: Explicit <h3>Q: ...</h3><p>A: ...</p> anywhere in the article
  const qaPrefixRegex = /<h3[^>]*>\s*Q\d*\s*[:.\-]\s*([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*>\s*A\d*\s*[:.\-]\s*([\s\S]*?)<\/p>/gi;
  while ((match = qaPrefixRegex.exec(content)) !== null) {
    pushFaq(match[1], match[2]);
  }

  // Pattern 5: Generic h3 followed by p inside any FAQ <h2>/<h3> section (supports topic prefixes like "Dholera SIR Frequently Asked Questions")
  const faqSectionRegex = /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>([\s\S]*?)(?=<h2\b|$)/gi;
  while ((match = faqSectionRegex.exec(content)) !== null) {
    const headingText = cleanText(match[2]);
    if (!FAQ_HEADING_RE.test(headingText)) continue;
    const sectionBody = match[3];
    const qaRegex = /<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
    let qaMatch;
    while ((qaMatch = qaRegex.exec(sectionBody)) !== null) {
      pushFaq(qaMatch[1], qaMatch[2]);
    }
  }

  if (faqs.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: {
        "@type": "Answer",
        text: a,
      },
    })),
  };
}
