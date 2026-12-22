import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

import { extractFaqSchema } from "../src/lib/faqSchema.js";
import { getSeoReview } from "../src/features/admin/utils/seoScore.js";

const require = createRequire(import.meta.url);
const { evaluateBlogSeo } = require("../../Dholera-backend/services/blogSeoScorer.js");

test("Challenger: faqSchema.js extracts bg-slate-5 + rounded-xl regardless of class order", () => {
  const html = `<div class="p-4 rounded-xl bg-slate-50 border"><h3>What is reversed class order?</h3><p>It should still be extracted.</p></div>`;
  const schema = extractFaqSchema(html);
  assert.ok(schema, "Expected FAQPage schema when rounded-xl appears before bg-slate-5");
  assert.equal(schema.mainEntity.length, 1);
});

test("Challenger: faqSchema.js extracts FAQ sections whose H2 has a topic prefix before 'Frequently Asked Questions'", () => {
  const html = `
    <h2>Dholera SIR Frequently Asked Questions</h2>
    <h3>What is the airport timeline?</h3>
    <p>Cargo operations are targeted for 2026.</p>
  `;
  const schema = extractFaqSchema(html);
  assert.ok(schema, "Expected FAQPage schema for 'Dholera SIR Frequently Asked Questions'");
  assert.equal(schema.mainEntity.length, 1);
});

test("Challenger: seoScore.js vs blogSeoScorer.js differential agreement on edge inputs", () => {
  const cases = [
    {
      name: "empty keyword with title",
      input: {
        title: "Dholera Airport Update",
        content: "<p>Dholera Airport Update</p>",
        focusKeyword: "",
        seoTitle: "Dholera Airport Update Guide For Smart City Investors",
        seoDescription:
          "Read the full Dholera Airport Update for investors evaluating land and infrastructure near Dholera Special Investment Region in Gujarat.",
        slug: "dholera-airport-update",
        imageUrl: "/img.jpg",
        imageAltText: "Dholera Airport Update",
        tags: "",
      },
    },
    {
      name: "subdomain link classification (sub.dholeraplatform.com)",
      input: {
        title: "Dholera",
        content:
          '<p>dholera</p><a href="https://dholeraplatform.com/a">1</a><a href="https://www.dholeraplatform.com/b">2</a><a href="https://sub.dholeraplatform.com/c">3</a><a href="https://dholeraplatform.com?ref=1">4</a>',
        focusKeyword: "dholera",
      },
    },
    {
      name: "multi-word partial keyword matching",
      input: {
        title: "Dholera",
        content: "<p>Dholera residential plots and Dholera industrial corridor.</p><h2>Dholera Guide</h2>",
        focusKeyword: "dholera smart city",
        seoTitle: "Dholera Investment Guide For Buyers And Builders Now",
        seoDescription:
          "Explore Dholera residential plots, industrial parks, expressway updates, and legal due diligence checklists before investing in Gujarat.",
        slug: "dholera-guide",
        imageUrl: "/a.jpg",
        imageAltText: "Dholera map",
        tags: "a,b,c,d",
      },
    },
    {
      name: "nested inline tags inside FAQ <h3> headings",
      input: {
        title: "Dholera",
        content:
          "<h3><span>What is Dholera?</span></h3><h3><strong>How to verify?</strong></h3><h3><b>Is TP1 ready?</b></h3>",
        focusKeyword: "dholera",
      },
    },
  ];

  for (const { name, input } of cases) {
    const fe = getSeoReview(input);
    const be = evaluateBlogSeo(input);
    assert.equal(fe.score, be.score, `${name}: score mismatch FE=${fe.score} vs BE=${be.score}`);
    assert.equal(
      fe.internalLinks,
      be.internalLinks,
      `${name}: internalLinks mismatch FE=${fe.internalLinks} vs BE=${be.internalLinks}`
    );
    assert.equal(
      fe.externalLinks,
      be.externalLinks,
      `${name}: externalLinks mismatch FE=${fe.externalLinks} vs BE=${be.externalLinks}`
    );
    assert.equal(fe.faqs, be.faqs, `${name}: faqs mismatch FE=${fe.faqs} vs BE=${be.faqs}`);
  }
});
