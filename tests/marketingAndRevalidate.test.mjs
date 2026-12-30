import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { registerHooks } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, "..");

function readFrontendFile(relPath) {
  return fs.readFileSync(path.join(frontendRoot, relPath), "utf8");
}

// ---------------------------------------------------------------------------
// 1. /api/revalidate Route Handler Contracts (with in-process Next module stubs)
// ---------------------------------------------------------------------------
const recordedCalls = {
  tags: [],
  paths: [],
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/cache") {
      return { shortCircuit: true, url: "virtual:next-cache-stub" };
    }
    if (specifier === "next/server") {
      return { shortCircuit: true, url: "virtual:next-server-stub" };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === "virtual:next-cache-stub") {
      return {
        shortCircuit: true,
        format: "module",
        source: `
          export function revalidateTag(tag, opts) {
            globalThis.__revalidateTestCalls.tags.push({ tag, opts });
          }
          export function revalidatePath(p) {
            globalThis.__revalidateTestCalls.paths.push(p);
          }
        `,
      };
    }
    if (url === "virtual:next-server-stub") {
      return {
        shortCircuit: true,
        format: "module",
        source: `
          export const NextResponse = {
            json(body, init = {}) {
              return new Response(JSON.stringify(body), {
                status: init.status || 200,
                headers: { "content-type": "application/json", ...(init.headers || {}) },
              });
            },
          };
        `,
      };
    }
    return nextLoad(url, context);
  },
});

globalThis.__revalidateTestCalls = recordedCalls;

const { POST: revalidatePOST, GET: revalidateGET } = await import(
  "../src/app/api/revalidate/route.js"
);
const { selectMarketPriceGuides, FALLBACK_MARKET_GUIDES } = await import(
  "../src/features/updates/guides.js"
);

function makeRevalidateRequest({ body, headers = {} } = {}) {
  const payloadText =
    body === undefined ? "" : typeof body === "string" ? body : JSON.stringify(body);
  return new Request("https://www.dholeraplatform.com/api/revalidate", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...headers,
    },
    body: payloadText,
  });
}

test("/api/revalidate: enforces secret config (503), auth (401), header variants (200), path traversal rejection (400), and Next 16 revalidateTag/revalidatePath", async () => {
  const prevSecret = process.env.REVALIDATE_SECRET;
  try {
    // 1. Missing REVALIDATE_SECRET -> 503
    delete process.env.REVALIDATE_SECRET;
    const res503 = await revalidatePOST(makeRevalidateRequest({ body: { slug: "tp1-guide" } }));
    assert.equal(res503.status, 503);

    // 2. Unauthorized cases -> 401
    process.env.REVALIDATE_SECRET = "dholera-test-revalidate-secret";
    const authFailCases = [
      { name: "missing secret header", headers: {} },
      { name: "wrong x-revalidate-secret", headers: { "x-revalidate-secret": "wrong-secret" } },
      { name: "wrong Bearer token", headers: { authorization: "Bearer wrong-secret" } },
    ];
    for (const tc of authFailCases) {
      const res401 = await revalidatePOST(makeRevalidateRequest({ body: {}, headers: tc.headers }));
      assert.equal(res401.status, 401, `Expected 401 for ${tc.name}`);
    }

    // 3. Path traversal / unsafe path rejection -> 400 and never passed to revalidatePath
    const badPathCases = [
      ["/../etc/passwd"],
      ["/blogs/../../secret"],
      ["//evil.example.com/phish"],
      ["relative-no-leading-slash"],
    ];
    for (const badPaths of badPathCases) {
      recordedCalls.tags.length = 0;
      recordedCalls.paths.length = 0;
      const badRes = await revalidatePOST(
        makeRevalidateRequest({
          body: { paths: badPaths },
          headers: { "x-revalidate-secret": "dholera-test-revalidate-secret" },
        })
      );
      assert.equal(badRes.status, 400, `Expected 400 for unsafe paths: ${JSON.stringify(badPaths)}`);
      assert.equal(recordedCalls.paths.length, 0);
    }

    // 4. Valid x-revalidate-secret with slug -> 200, revalidateTag("updates", { expire: 0 }), core + localized slug paths
    recordedCalls.tags.length = 0;
    recordedCalls.paths.length = 0;
    const okHeaderRes = await revalidatePOST(
      makeRevalidateRequest({
        body: { slug: "dholera-tp1-rates-2026", id: 311 },
        headers: { "x-revalidate-secret": "dholera-test-revalidate-secret" },
      })
    );
    assert.equal(okHeaderRes.status, 200);
    const okJson = await okHeaderRes.json();
    assert.equal(okJson.ok, true);

    assert.ok(
      recordedCalls.tags.some((entry) => entry.tag === "updates" && entry.opts?.expire === 0),
      "Expected revalidateTag('updates', { expire: 0 })"
    );
    for (const expectedPath of [
      "/",
      "/blogs",
      "/hi/blogs",
      "/gu/blogs",
      "/tp-maps",
      "/projects",
      "/navagam_project",
      "/infrastructure",
      "/sitemap.xml",
      "/blogs/dholera-tp1-rates-2026",
      "/hi/blogs/dholera-tp1-rates-2026",
      "/gu/blogs/dholera-tp1-rates-2026",
    ]) {
      assert.ok(recordedCalls.paths.includes(expectedPath), `Missing revalidatePath('${expectedPath}')`);
    }

    // 5. Valid Authorization: Bearer <secret> -> 200
    recordedCalls.tags.length = 0;
    recordedCalls.paths.length = 0;
    const bearerRes = await revalidatePOST(
      makeRevalidateRequest({
        body: { paths: ["/investment-guide"] },
        headers: { authorization: "Bearer dholera-test-revalidate-secret" },
      })
    );
    assert.equal(bearerRes.status, 200);
    assert.ok(recordedCalls.paths.includes("/investment-guide"));

    // 6. Non-POST returns 405
    const getRes = await revalidateGET();
    assert.equal(getRes.status, 405);

    // 7. Regression: URL-encoded traversal variants must be rejected with 400 and never passed to revalidatePath
    for (const encodedPath of ["/blogs/%2e%2e", "/blogs/%2e%2e/admin", "/blogs/%2E%2E%2Fsecret", "/%5c%5cevil.com"]) {
      recordedCalls.tags.length = 0;
      recordedCalls.paths.length = 0;
      const encRes = await revalidatePOST(
        makeRevalidateRequest({
          body: { paths: [encodedPath] },
          headers: { "x-revalidate-secret": "dholera-test-revalidate-secret" },
        })
      );
      assert.equal(encRes.status, 400, `Expected 400 for encoded traversal path: ${encodedPath}`);
      assert.equal(recordedCalls.paths.length, 0, `Encoded traversal path leaked to revalidatePath: ${encodedPath}`);
    }

    // 8. Regression: whitespace-only REVALIDATE_SECRET must be treated as unconfigured (503)
    process.env.REVALIDATE_SECRET = "   ";
    const wsRes = await revalidatePOST(
      makeRevalidateRequest({
        body: { slug: "tp1-guide" },
        headers: { "x-revalidate-secret": "   " },
      })
    );
    assert.equal(wsRes.status, 503, "Whitespace-only REVALIDATE_SECRET should return 503, not 401");
  } finally {
    if (prevSecret === undefined) delete process.env.REVALIDATE_SECRET;
    else process.env.REVALIDATE_SECRET = prevSecret;
  }
});

// ---------------------------------------------------------------------------
// 2. selectMarketPriceGuides & Fallback Guide Contracts
// ---------------------------------------------------------------------------
test("selectMarketPriceGuides: excludes isExclusive, prioritizes price/rate/TP guides, breaks ties by publishedAt DESC, and returns curated fallback when empty", () => {
  const sampleUpdates = [
    {
      id: 101,
      title: "Dholera Cultural Festival Opens",
      slug: "dholera-cultural-festival",
      category: "Events",
      content: "<p>A community festival took place near the civic center.</p>",
      publishedAt: "2026-12-29T10:00:00.000Z",
      isExclusive: false,
      lang: "en",
    },
    {
      id: 102,
      title: "App-Exclusive TP1 Price Sheet",
      slug: "exclusive-tp1-price-sheet",
      category: "Investment",
      content: "<p>TP1 rates and 7/12 checklist.</p>",
      publishedAt: "2026-12-30T09:00:00.000Z",
      isExclusive: true,
      lang: "en",
    },
    {
      id: 103,
      title: "Dholera SIR Residential Plots Price 2026: TP1–TP6 Rates & Buyer Guide",
      slug: "dholera-sir-residential-plots-price-2026-tp1-tp6-guide",
      category: "Investment",
      content: "<p>Detailed TP1 to TP6 residential plot rate matrix and 7/12 checklist for 2026 buyers.</p>",
      publishedAt: "2026-12-28T08:30:00.000Z",
      isExclusive: false,
      lang: "en",
    },
    {
      id: 104,
      title: "TP2 NA Plot Rates & Jantri Resale Checklist",
      slug: "tp2-na-plot-rates-jantri-resale-checklist",
      category: "Price Guide",
      content: "<p>Compare TP2 sq. yd rates, Collector NA, and Jantri benchmarks.</p>",
      publishedAt: "2026-12-30T06:30:00.000Z",
      isExclusive: false,
      lang: "en",
    },
    {
      id: 105,
      title: "Dholera Plot Investment Guide & Market Valuation",
      slug: "dholera-plot-investment-guide-valuation",
      category: "Investment",
      content: "<p>Market guide for residential plots in Dholera SIR.</p>",
      publishedAt: "2026-12-27T06:00:00.000Z",
      isExclusive: false,
      lang: "en",
    },
  ];

  const selected = selectMarketPriceGuides(sampleUpdates, 3, "en");
  assert.equal(selected.length, 3);
  assert.equal(
    selected.some((g) => g.id === 102 || g.href.includes("exclusive-tp1-price-sheet")),
    false,
    "isExclusive updates must never leak into public cross-link guides"
  );
  assert.equal(
    selected.some((g) => g.id === 101),
    false,
    "Generic non-price/non-guide news should rank below 3 market/price guides"
  );
  for (const guide of selected) {
    assert.ok(guide.href.startsWith("/blogs/"));
    assert.ok(guide.excerpt.length <= 120);
    assert.equal(guide.isFallback, false);
  }

  // Fallback contracts when empty or only exclusive posts
  const emptyFallback = selectMarketPriceGuides([], 3, "en");
  assert.equal(emptyFallback.length, 3);
  assert.ok(emptyFallback.every((g) => g.isFallback === true));
  assert.deepEqual(
    FALLBACK_MARKET_GUIDES.map((g) => g.href),
    ["/blogs", "/investment-guide", "/blogs/dholera-sir-ultimate-investment-destination-2026"]
  );
  assert.equal(selectMarketPriceGuides([sampleUpdates[1]], 3, "en").every((g) => g.isFallback), true);
});

// ---------------------------------------------------------------------------
// 3. Frontend Marketing & App Visibility Invariants
// ---------------------------------------------------------------------------
test("BlogShareStrip & Analytics: WhatsApp share pre-fills headline + canonical URL and carries data-analytics-skip-global='true'", () => {
  const shareStrip = readFrontendFile("src/features/updates/components/BlogShareStrip.jsx");
  const analytics = readFrontendFile("src/components/common/Analytics.js");
  const blogDetail = readFrontendFile("src/app/(public)/blogs/[slug]/page.js");

  assert.match(shareStrip, /https:\/\/wa\.me\/\?text=\$\{encodeURIComponent\(whatsappText\)\}/);
  assert.match(shareStrip, /const whatsappText = `\$\{headline\} — \$\{shareUrl\}`/);
  assert.match(shareStrip, /data-analytics-skip-global="true"/);
  assert.match(shareStrip, /twitter\.com\/intent\/tweet/);
  assert.match(shareStrip, /linkedin\.com\/sharing\/share-offsite/);
  assert.match(shareStrip, /navigator\.clipboard\?\.writeText/);
  assert.match(shareStrip, /event:\s*"blog_share"/);

  assert.match(analytics, /link\.hasAttribute\("data-analytics-skip-global"\)/);
  assert.match(blogDetail, /<BlogShareStrip[\s\S]*position="top"/);
  assert.match(blogDetail, /<BlogShareStrip[\s\S]*position="bottom"/);
});

test("BlogMobileStickyBar & ClientLayout: single mobile sticky bar on blog detail routes via hideMobileBar", () => {
  const stickyBar = readFrontendFile("src/features/updates/components/BlogMobileStickyBar.jsx");
  const clientLayout = readFrontendFile("src/components/layout/ClientLayout.js");
  const floatingActions = readFrontendFile("src/components/layout/FloatingActions.js");
  const blogDetail = readFrontendFile("src/app/(public)/blogs/[slug]/page.js");

  assert.match(stickyBar, /sm:hidden fixed bottom-0/);
  assert.match(stickyBar, /Get TP1–TP6 Rate Sheet/);
  assert.match(stickyBar, /WhatsApp Site Visit/);
  assert.match(stickyBar, /openBlogRateSheetMagnet/);
  assert.match(stickyBar, /data-analytics-skip-global="true"/);

  assert.match(clientLayout, /isBlogDetailPath\s*=/);
  assert.match(clientLayout, /dholera-sir-ultimate-investment-destination-2026/);
  assert.match(clientLayout, /<FloatingActions[\s\S]*hideMobileBar=\{isBlogDetailPath\}/);

  // Regression: isBlogDetailPath regex must tolerate an optional trailing slash while still excluding static blog and /blogs index
  const regexMatch = clientLayout.match(/isBlogDetailPath\s*=\s*(\/[^;]+\/)\.test/);
  assert.ok(regexMatch, "Expected regex literal for isBlogDetailPath in ClientLayout.js");
  const isBlogDetailRegex = eval(regexMatch[1]); // eslint-disable-line no-eval
  assert.equal(isBlogDetailRegex.test("/blogs/dholera-tp1-guide"), true);
  assert.equal(isBlogDetailRegex.test("/blogs/dholera-tp1-guide/"), true, "Trailing slash blog detail path should hide global mobile bar");
  assert.equal(isBlogDetailRegex.test("/hi/blogs/dholera-tp1-guide/"), true, "Localized trailing slash blog detail path should hide global mobile bar");
  assert.equal(isBlogDetailRegex.test("/blogs/dholera-sir-ultimate-investment-destination-2026"), false);
  assert.equal(isBlogDetailRegex.test("/blogs"), false);

  assert.match(floatingActions, /hideMobileBar\s*=\s*false/);
  assert.match(floatingActions, /!hideMobileBar/);
  assert.match(blogDetail, /<BlogMobileStickyBar\b/);
});

test("BlogRateSheetLeadMagnet & BlogPopupTrigger: 50% scroll, Indian phone normalization, /leads submission, and popup suppression key", () => {
  const magnet = readFrontendFile("src/features/updates/components/BlogRateSheetLeadMagnet.jsx");
  const popup = readFrontendFile("src/components/leads/BlogPopupTrigger.js");

  assert.match(magnet, /2026 TP1–TP6 Rate Sheet \+ 7\/12 Checklist/);
  assert.match(magnet, /depth >= 0\.5/);
  assert.match(magnet, /openBlogRateSheetMagnet/);
  assert.match(magnet, /replace\(\/\\D\/g,\s*""\)\.replace\(\/\^0\+\/,\s*""\)/);
  assert.match(magnet, /digitsOnly\.length === 12 && digitsOnly\.startsWith\("91"\)/);
  assert.match(magnet, /\/\^\[6-9\]\\d\{9\}\$\//);
  assert.match(magnet, /apiClient\.post\("\/leads"/);
  assert.match(magnet, /blog_lead_popup_dismissed/);
  assert.match(magnet, /data-blog-popup-modal="true"/);

  assert.match(popup, /blog_lead_popup_dismissed/);
  assert.match(popup, /data-blog-popup-modal="true"/);
  assert.match(
    popup,
    /try\s*\{[\s\S]*sessionStorage\.(?:getItem|setItem)/,
    "BlogPopupTrigger must guard sessionStorage access in try/catch for storage-restricted browsers"
  );
});

test("/blogs?audience=app propagation & cross-link guides integration across /tp-maps, /projects, /navagam_project, /infrastructure", () => {
  const blogsPage = readFrontendFile("src/app/(public)/blogs/page.js");
  const blogsClient = readFrontendFile("src/app/(public)/blogs/BlogsClient.js");
  const blogDetail = readFrontendFile("src/app/(public)/blogs/[slug]/page.js");
  const blogLeadMagnets = readFrontendFile("src/features/updates/components/BlogLeadMagnets.jsx");

  assert.match(blogsPage, /resolvedSearchParams\?\.audience/);
  assert.match(blogsPage, /getUpdates\(undefined,\s*lang,\s*audience\)/);
  assert.match(blogsPage, /<BlogsClient[\s\S]*audience=\{audience\}/);

  assert.match(blogsClient, /audience\s*===\s*"app"\s*\|\|\s*post\.isExclusive/);
  assert.match(blogsClient, /\?audience=app/);

  assert.match(blogDetail, /resolvedSearchParams\?\.audience/);
  assert.match(blogDetail, /getUpdateByRouteKey\(\s*(?:slug|routeKey)\s*,\s*lang\s*,\s*audience\s*\)/);
  assert.match(blogDetail, /<BlogLeadMagnets[\s\S]*audience=\{audience\}/);
  assert.match(blogLeadMagnets, /audience\s*===\s*"app"/);

  const crossLinkTargets = [
    ["src/app/(public)/tp-maps/page.js", "src/app/(public)/tp-maps/TpMapsClient.js"],
    ["src/app/(public)/projects/page.js", "src/app/(public)/projects/ProjectsClient.js"],
    ["src/app/(public)/navagam_project/page.js", "src/app/(public)/navagam_project/NavagamProjectClient.js"],
    ["src/app/(public)/infrastructure/page.js", "src/app/(public)/infrastructure/InfrastructureClient.js"],
  ];

  for (const [serverPath, clientPath] of crossLinkTargets) {
    const serverSrc = readFrontendFile(serverPath);
    const clientSrc = readFrontendFile(clientPath);
    assert.match(serverSrc, /getUpdates\(/, `${serverPath} must fetch updates on the server`);
    assert.match(serverSrc, /selectMarketPriceGuides/, `${serverPath} must select market guides`);
    assert.match(clientSrc, /LatestMarketGuides/, `${clientPath} must render LatestMarketGuides`);
  }

  const navagamClient = readFrontendFile("src/app/(public)/navagam_project/NavagamProjectClient.js");
  assert.match(navagamClient, /tone="light"/);
});
