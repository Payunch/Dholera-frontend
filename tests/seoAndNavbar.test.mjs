import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getSeoReview, makeSlug } from "../src/features/admin/utils/seoScore.js";
import { extractFaqSchema } from "../src/lib/faqSchema.js";
import { getBlogPath, getBlogSlug, getNumericBlogId, slugifyBlogTitle } from "../src/lib/blogSlug.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, "..");

function readFrontendFile(relPath) {
  return fs.readFileSync(path.join(frontendRoot, relPath), "utf8");
}

function buildCompliantContent(focusKeyword = "dholera international airport") {
  const filler =
    "Verified infrastructure progress across Town Planning Schemes supports industrial manufacturing, logistics corridors, and urban utility readiness for serious stakeholders evaluating Dholera Special Investment Region. ";
  const kwFiller =
    `Verified infrastructure progress for ${focusKeyword} across Town Planning Schemes supports industrial manufacturing and logistics readiness. `;

  const bodyFiller = Array.from({ length: 42 }, (_, idx) => (idx < 4 ? kwFiller : filler)).join(" ");

  return `
    <p class="lead">The ${focusKeyword} project is transforming Gujarat air cargo and industrial connectivity.</p>
    <h2>Understanding ${focusKeyword} Connectivity</h2>
    <p>Explore <a href="/tp-maps">TP Maps</a>, <a href="https://dholeraplatform.com/smart-city">Smart City Brief</a>, <a href="https://www.dholeraplatform.com/investment-guide">Investment Guide</a>, and official updates at <a href="https://dholera.gujarat.gov.in">DSIRDA</a> and <a href="https://www.aai.aero">AAI</a>.</p>
    <p>${bodyFiller}</p>
    <h2>Zoning and Verification Checklist</h2>
    <h2>Frequently Asked Questions</h2>
    <h3>What cargo capacity is planned at ${focusKeyword}?</h3>
    <p>Phased cargo and passenger terminals are planned for regional logistics.</p>
    <h3>When should buyers verify Collector NA status?</h3>
    <p>Before executing any plot agreement or token payment.</p>
    <h3>Is TP4 positioned near the airport corridor?</h3>
    <p>Yes, TP4 borders key aviation and logistics precincts.</p>
  `;
}

test("seoScore.js: 18-rule rubric scores 100/100 for compliant article and classifies owned-domain links & diverse FAQs", () => {
  const result = getSeoReview({
    title: "Dholera International Airport Cargo & Connectivity Guide",
    content: buildCompliantContent("dholera international airport"),
    focusKeyword: "Dholera International Airport",
    seoTitle: "Dholera International Airport Cargo & Connectivity Guide", // 56 chars
    seoDescription:
      "Explore verified Dholera International Airport milestones, cargo terminal connectivity, TP scheme zoning checks, and buyer due diligence across Dholera SIR.", // 154 chars
    slug: "dholera-international-airport-cargo-guide",
    imageUrl: "/uploads/images/airport.webp",
    imageAltText: "Aerial view of Dholera International Airport runway construction",
    tags: "Dholera International Airport, Dholera SIR, Gujarat Logistics, TP4 Zoning, Smart City",
  });

  assert.equal(result.checks.length, 18);
  assert.equal(result.score, 100);
  assert.equal(result.internalLinks, 3);
  assert.equal(result.externalLinks, 2);
  assert.equal(result.faqs, 3);
  assert.ok(result.wordCount >= 1000);

  const commaStuffed = getSeoReview({
    title: "Dholera Airport Update",
    content: "<p>Dholera Airport</p>",
    focusKeyword: "Dholera Airport, Dholera SIR",
  });
  const singlePhraseCheck = commaStuffed.checks.find(([label]) => label.includes("single phrase"));
  assert.equal(singlePhraseCheck[1], false);
  assert.equal(makeSlug("Dholera Airport 2026!"), "dholera-airport-2026");
});

test("faqSchema.js: extracts unified FAQPage JSON-LD across card-inset, bg-slate-50, accordion, Q/A, and H2 FAQ formats", () => {
  const html = `
    <div class="card-inset"><h3>Q1: What is Dholera SIR?</h3><p>A: A greenfield smart city in Gujarat.</p></div>
    <div class="p-4 bg-slate-50 border rounded-xl"><h3>How far is Dholera from Ahmedabad?</h3><p>Roughly 100 km via expressway.</p></div>
    <details class="faq-accordion-item"><summary><span class="faq-q-text">Should buyers check NA status?</span></summary><div class="faq-accordion-body">Yes, always verify Collector NA records.</div></details>
    <h3>Q2: What is TP1?</h3><p>A2: The primary activation town planning scheme.</p>
    <h2>Frequently Asked Questions</h2>
    <h3>Can NRIs purchase residential plots?</h3><p>Yes, subject to applicable FEMA rules.</p>
  `;

  const schema = extractFaqSchema(html);
  assert.ok(schema);
  assert.equal(schema["@type"], "FAQPage");
  assert.equal(schema.mainEntity.length, 5);
  assert.equal(schema.mainEntity[0].name, "What is Dholera SIR?");
  assert.equal(schema.mainEntity[0].acceptedAnswer.text, "A greenfield smart city in Gujarat.");
  assert.equal(extractFaqSchema("<p>No questions here</p>"), null);
});

test("blogSlug.js: resolves canonical localized blog slugs and paths", () => {
  assert.equal(slugifyBlogTitle("Dholera Airport Phase-1 Update!"), "dholera-airport-phase-1-update");
  assert.equal(getBlogSlug({ id: 42, slug: "dholera-airport-update", title: "Ignored" }), "dholera-airport-update");
  assert.equal(
    getBlogPath({ id: 42, slug: "dholera-airport-update", lang: "hi" }),
    "/hi/blogs/dholera-airport-update"
  );
  assert.equal(getNumericBlogId("42-dholera-airport"), "42");
});

test("R2 Navbar & SidebarDrawer: About Us (/about-us) present in desktop & mobile menus without duplicate hamburger", () => {
  const navbar = readFrontendFile("src/components/layout/Navbar.js");
  const sidebar = readFrontendFile("src/components/layout/SidebarDrawer.js");
  const nextConfig = readFrontendFile("next.config.js");

  // Single Side menu toggle button, no competing duplicate hamburger
  const sideMenuButtons = navbar.match(/aria-label="Side menu"/g) || [];
  assert.equal(sideMenuButtons.length, 1);

  // Desktop nav & mobile nav both expose /about-us cleanly
  assert.match(navbar, /aria-label="Primary navigation"/);
  assert.match(navbar, /aria-label="Mobile navigation"/);
  assert.match(navbar, /href:\s*['"]\/about-us['"]/);
  assert.match(navbar, /mobileQuickItems[\s\S]*\/about-us/);

  // SidebarDrawer places About Us near the top of navItems (within first 4 entries)
  const navItemsBlock = sidebar.match(/const navItems = \[([\s\S]*?)\];/)?.[1] || "";
  const hrefMatches = [...navItemsBlock.matchAll(/href:\s*["']([^"']+)["']/g)].map((m) => m[1]);
  const aboutIdx = hrefMatches.indexOf("/about-us");
  assert.ok(aboutIdx >= 0 && aboutIdx <= 3, `Expected /about-us near top of SidebarDrawer, found at index ${aboutIdx}`);

  // next.config.js redirects /about and /about-me to /about-us
  assert.match(nextConfig, /source:\s*["']\/about["'][\s\S]*?destination:\s*["']\/about-us["']/);
  assert.match(nextConfig, /source:\s*["']\/about-me["'][\s\S]*?destination:\s*["']\/about-us["']/);
});

test("R3 Frontend Blog SEO: listing, detail, static blog, components, and sitemap enforce structured SEO invariants", () => {
  const blogsLayout = readFrontendFile("src/app/(public)/blogs/layout.js");
  const blogsPage = readFrontendFile("src/app/(public)/blogs/page.js");
  const blogsClient = readFrontendFile("src/app/(public)/blogs/BlogsClient.js");
  const blogDetailPage = readFrontendFile("src/app/(public)/blogs/[slug]/page.js");
  const articleBody = readFrontendFile("src/features/updates/components/ArticleBody.js");
  const blogQuickLinks = readFrontendFile("src/features/updates/components/BlogQuickLinks.jsx");
  const updateCard = readFrontendFile("src/features/updates/components/UpdateCard.js");
  const staticBlog = readFrontendFile(
    "src/app/(public)/blogs/dholera-sir-ultimate-investment-destination-2026/page.js"
  );
  const sitemap = readFrontendFile("src/app/sitemap.js");

  // blogs/layout.js must not emit BreadcrumbSchema (moved into blogs/page.js to prevent duplicates on /blogs/[slug])
  assert.doesNotMatch(blogsLayout, /BreadcrumbSchema/);

  // blogs/page.js emits generateMetadata + localized CollectionPage + ItemList + BreadcrumbSchema
  assert.match(blogsPage, /export async function generateMetadata/);
  assert.match(blogsPage, /"@type":\s*"CollectionPage"/);
  assert.match(blogsPage, /"@type":\s*"ItemList"/);
  assert.match(blogsPage, /<BreadcrumbSchema/);

  // BlogsClient.js has H1 -> H2 -> H3 semantic outline and imageAltText fallback
  assert.match(blogsClient, /<h1\b/);
  assert.match(blogsClient, /<h2\b/);
  assert.match(blogsClient, /<h3\b/);
  assert.match(blogsClient, /post\.imageAltText\s*\|\|\s*post\.title/);

  // Detail page emits single FAQPage JSON-LD (no legacy <FaqSchema> duplicate) and localized Breadcrumb/Share
  assert.doesNotMatch(blogDetailPage, /<FaqSchema\b/);
  assert.match(blogDetailPage, /extractFaqSchema/);
  assert.match(blogDetailPage, /mainEntityOfPage/);
  assert.match(blogDetailPage, /wordCount/);
  assert.match(blogDetailPage, /path:\s*localizedPath/);
  assert.match(blogDetailPage, /alt:\s*imageAlt/);

  // ArticleBody demotes H1 inside content; BlogQuickLinks avoids <h3> inside <span>; UpdateCard strips HTML & uses imageAltText
  assert.match(articleBody, /<h1\(\[\^>\]\*\)>/);
  assert.doesNotMatch(blogQuickLinks, /<span[^>]*>[\s\S]*?<h3\b/);
  assert.match(updateCard, /update\.imageAltText\s*\|\|\s*update\.title/);

  // Legacy static blog removes next/head and includes canonical, OG, BreadcrumbSchema, Article JSON-LD
  assert.doesNotMatch(staticBlog, /next\/head/);
  assert.match(staticBlog, /alternates:\s*\{\s*canonical:/);
  assert.match(staticBlog, /openGraph:/);
  assert.match(staticBlog, /<BreadcrumbSchema/);
  assert.match(staticBlog, /"@type":\s*"Article"/);

  // Sitemap includes /about-us and uses updatedAt || publishedAt || createdAt
  assert.match(sitemap, /\/about-us/);
  assert.match(sitemap, /update\.updatedAt\s*\|\|\s*update\.publishedAt\s*\|\|\s*update\.createdAt/);
});
