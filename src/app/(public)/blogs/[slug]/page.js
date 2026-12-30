import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { ChevronLeft, Calendar, Clock, Lock } from "lucide-react";
import { format } from "date-fns";
import { getUpdateByRouteKey, getUpdates } from "@/features/updates/api";
import { ArticleBody } from "@/features/updates/components/ArticleBody";
import { cn } from "@/lib/utils";
import { SITE_BASE_URL } from "@/lib/api";
import { BlogPopupTrigger } from "@/components/leads/BlogPopupTrigger";
import { siteConfig } from "@/config/site";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import { getBlogSlug, getBlogPath } from "@/lib/blogSlug";
import { formatBlogTimestampIst } from "@/lib/dateFormat";
import { CommentSection } from "@/features/updates/components/CommentSection";
import { BlogQuickLinks } from "@/features/updates/components/BlogQuickLinks";
import { BlogLeadMagnets } from "@/features/updates/components/BlogLeadMagnets";
import { BlogConversionSection } from "@/features/updates/components/BlogConversionSection";
import { BlogMobileStickyBar } from "@/features/updates/components/BlogMobileStickyBar";
import { BlogShareStrip } from "@/features/updates/components/BlogShareStrip";
import { BlogRateSheetLeadMagnet } from "@/features/updates/components/BlogRateSheetLeadMagnet";
import { BlogReadingProgress } from "@/features/updates/components/BlogReadingProgress";
import { BlogTableOfContents, extractArticleHeadings } from "@/features/updates/components/BlogTableOfContents";
import { DailyScheduleBanner } from "@/features/updates/components/DailyScheduleBanner";
import { Translate } from "@/components/i18n/Translate";
import { extractFaqSchema } from "@/lib/faqSchema";

export const dynamic = "force-dynamic";

// Dynamic SEO
export async function generateMetadata({ params, searchParams, explicitLang: propExplicitLang }, parent) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const audience = resolvedSearchParams?.audience === "app" ? "app" : "web";
  const cookieStore = await cookies();
  const lang = propExplicitLang || resolvedSearchParams?.explicitLang || cookieStore.get('NEXT_LOCALE')?.value || cookieStore.get('preferred_language')?.value || 'en';
  
  const update = await getUpdateByRouteKey(slug, lang, audience);
  if (!update) return {};

  const expectedSlug = getBlogSlug(update);
  const localizedPath = lang && lang !== 'en' ? `/${lang}/blogs/${expectedSlug}` : `/blogs/${expectedSlug}`;
  const canonicalUrl = `${siteConfig.url}${localizedPath}`;
  const hasTranslation = lang && lang !== 'en' && Boolean(update.original_title);
  const resolvedTitle = hasTranslation ? update.title : (update.seoTitle || update.title);
  const resolvedDescription = update.seoDescription || (update.content || "").slice(0, 160).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const titleMetadata = resolvedTitle && (resolvedTitle.length >= 45 || resolvedTitle.toLowerCase().includes("dholera platform"))
    ? { absolute: resolvedTitle }
    : resolvedTitle;

  const previousImages = (await parent).openGraph?.images || [];
  const DEFAULT_FALLBACK_IMG = "https://res.cloudinary.com/dhf36t4vw/image/upload/v1794806547/dholera/images/dholera-expressway-land-2026-corridor-cover-nov16.jpg";

  let imgSrc = update.imageUrl 
    ? (
        update.imageUrl.startsWith("http") ? update.imageUrl : 
        update.imageUrl.startsWith("/uploads/") ? `${SITE_BASE_URL}${update.imageUrl}` :
        update.imageUrl
      )
    : null;

  if (!imgSrc || imgSrc.includes("dholerahub.com")) {
    const contentMatch = update.content ? update.content.match(/<img[^>]+src=["']([^"']+)["']/i) : null;
    imgSrc = (contentMatch && !contentMatch[1].includes("dholerahub.com")) ? contentMatch[1] : DEFAULT_FALLBACK_IMG;
  }

  const imageAlt = update.imageAltText || resolvedTitle;
  const ogImages = imgSrc
    ? [{ url: imgSrc, width: 1200, height: 630, alt: imageAlt }, ...previousImages]
    : previousImages;

  return {
    title: titleMetadata,
    description: resolvedDescription,
    alternates: { 
      canonical: canonicalUrl,
      languages: {
        'en': `${siteConfig.url}/blogs/${expectedSlug}`,
        'gu': `${siteConfig.url}/gu/blogs/${expectedSlug}`,
        'hi': `${siteConfig.url}/hi/blogs/${expectedSlug}`,
        'x-default': `${siteConfig.url}/blogs/${expectedSlug}`,
      }
    },
    authors: [{ name: update.author || "Naresh Gohel", url: "/author/naresh-gohel" }],
    keywords: update.seoKeywords || update.tags || "Dholera, Real Estate, Investment",
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: lang === "gu" ? "gu_IN" : lang === "hi" ? "hi_IN" : "en_IN",
      images: ogImages,
      type: "article",
      publishedTime: update.publishedAt || update.createdAt,
      modifiedTime: update.updatedAt || update.publishedAt || update.createdAt,
      authors: [update.author || "Naresh Gohel"],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      images: imgSrc ? [{ url: imgSrc, alt: imageAlt }] : [],
    }
  };
}

const CATEGORY_COLORS = {
  Infrastructure: "text-blue-600 border-blue-100 bg-blue-50",
  Industrial: "text-green-700 border-green-100 bg-green-50",
  Planning: "text-purple-700 border-purple-100 bg-purple-50",
  Investment: "text-orange-600 border-orange-100 bg-orange-50",
  General: "text-slate-600 dark:text-slate-400 border-slate-100 bg-white dark:bg-slate-900",
};

const TOPIC_KEYWORDS = [
  "semiconductor", "tata", "fab", "expressway", "highway", "airport", "aerocity",
  "tp1", "tp2", "diwali", "pacham", "bestu", "metro", "solar", "canal",
  "collector", "legal", "registry", "commercial", "residential", "industrial", "price", "rate"
];

function selectRelatedBlogs(allUpdates, currentUpdate, lang, fallbackImg, audience = "web") {
  if (!Array.isArray(allUpdates) || allUpdates.length === 0) return [];

  const currentTags = (currentUpdate.tags || "")
    .toLowerCase()
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const currentHaystack = `${currentUpdate.title || ""} ${currentUpdate.seoTitle || ""} ${currentUpdate.tags || ""}`.toLowerCase();
  const currentTopics = TOPIC_KEYWORDS.filter((kw) => currentHaystack.includes(kw));

  const scored = allUpdates
    .filter((item) => item?.id && item.id !== currentUpdate.id)
    .map((item, idx) => {
      let score = 0;
      if (item.category && currentUpdate.category && item.category === currentUpdate.category) {
        score += 4;
      }

      const itemTags = (item.tags || "").toLowerCase().split(",").map((t) => t.trim()).filter(Boolean);
      for (const tag of currentTags) {
        if (itemTags.includes(tag)) score += 3;
      }

      const itemHaystack = `${item.title || ""} ${item.seoTitle || ""} ${item.tags || ""}`.toLowerCase();
      for (const kw of currentTopics) {
        if (itemHaystack.includes(kw)) score += 3;
      }

      // Slight freshness boost for newer reports when scores tie
      score += Math.max(0, (10 - idx) * 0.25);

      const rawImg = item.imageUrl && !item.imageUrl.includes("dholerahub.com")
        ? (item.imageUrl.startsWith("http") ? item.imageUrl : item.imageUrl.startsWith("/uploads/") ? `${SITE_BASE_URL}${item.imageUrl}` : item.imageUrl)
        : fallbackImg;

      const rawExcerpt = item.seoDescription || (item.content || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      const excerpt = rawExcerpt.length > 130 ? `${rawExcerpt.slice(0, 127).trim()}...` : rawExcerpt;

      const dateVal = item.publishedAt || item.createdAt;
      let dateLabel = "";
      try {
        if (dateVal) dateLabel = format(new Date(dateVal), "MMM d, yyyy");
      } catch {
        dateLabel = "";
      }

      const itemSlug = getBlogSlug(item);
      const baseHref = (lang && lang !== "en") ? `/${lang}/blogs/${itemSlug}` : `/blogs/${itemSlug}`;
      const href = audience === "app" || item.isExclusive ? `${baseHref}?audience=app` : baseHref;

      return {
        id: item.id,
        title: (lang && lang !== "en" && item.original_title) ? item.title : (item.seoTitle || item.title),
        category: item.category || "Update",
        imageUrl: rawImg,
        excerpt,
        dateLabel,
        href,
        score,
      };
    });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3);
}

export default async function UpdateDetailPage({ params, searchParams, explicitLang: propExplicitLang }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const audience = resolvedSearchParams?.audience === "app" ? "app" : "web";
  const cookieStore = await cookies();
  const lang = propExplicitLang || resolvedSearchParams?.explicitLang || cookieStore.get('NEXT_LOCALE')?.value || cookieStore.get('preferred_language')?.value || 'en';

  const [update, allUpdates] = await Promise.all([
    getUpdateByRouteKey(slug, lang, audience),
    getUpdates(undefined, lang, audience).catch(() => []),
  ]);

  if (!update) {
    notFound();
  }

  const expectedSlug = getBlogSlug(update);
  if (slug !== expectedSlug) {
    permanentRedirect(`${getBlogPath(update)}${audience === "app" ? "?audience=app" : ""}`);
  }

  const DEFAULT_FALLBACK_IMG = "https://res.cloudinary.com/dhf36t4vw/image/upload/v1794806547/dholera/images/dholera-expressway-land-2026-corridor-cover-nov16.jpg";

  let imgSrc = update.imageUrl 
    ? (
        update.imageUrl.startsWith("http") ? update.imageUrl : 
        update.imageUrl.startsWith("/uploads/") ? `${SITE_BASE_URL}${update.imageUrl}` :
        update.imageUrl
      )
    : null;

  if (!imgSrc || imgSrc.includes("dholerahub.com")) {
    const contentMatch = update.content ? update.content.match(/<img[^>]+src=["']([^"']+)["']/i) : null;
    imgSrc = (contentMatch && !contentMatch[1].includes("dholerahub.com")) ? contentMatch[1] : DEFAULT_FALLBACK_IMG;
  }
  const imgPos = update.imagePosition || "top";
  const catColor = CATEGORY_COLORS[update.category] || CATEGORY_COLORS.General;
  const publishedAt = update.publishedAt || update.createdAt;
  const langPrefix = (lang && lang !== "en") ? `/${lang}` : "";
  const localizedPath = `${langPrefix}/blogs/${expectedSlug}`;
  const hasTranslation = Boolean(lang && lang !== "en" && update.original_title);
  const resolvedHeadline = hasTranslation ? update.title : (update.seoTitle || update.title);
  const resolvedDescription = update.seoDescription || (update.content || "").slice(0, 160).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const plainText = (update.content || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const tocHeadings = extractArticleHeadings(update.content);
  const homeBreadcrumbName = lang === "hi" ? "मुख्य पृष्ठ" : lang === "gu" ? "મુખ્ય પૃષ્ઠ" : "Home";
  const blogsBreadcrumbName = lang === "hi" ? "ब्लॉग" : lang === "gu" ? "બ્લોગ્સ" : "Blogs";

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": update.category === "News" ? "NewsArticle" : "Article",
    inLanguage: lang === "gu" ? "gu-IN" : lang === "hi" ? "hi-IN" : "en-IN",
    headline: resolvedHeadline,
    description: resolvedDescription,
    ...(update.seoKeywords || update.tags ? { keywords: update.seoKeywords || update.tags } : {}),
    articleSection: update.category || "Intelligence",
    ...(wordCount > 0 ? { wordCount, timeRequired: `PT${readingMinutes}M` } : {}),
    datePublished: publishedAt,
    dateModified: update.updatedAt || publishedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.url}${localizedPath}`,
    },
    author: { "@type": "Person", name: update.author || "Naresh Gohel", url: `${siteConfig.url}/author/naresh-gohel` },
    publisher: {
      "@type": "Organization",
      name: "Dholera Platform",
      url: siteConfig.url,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/icon.png` },
    },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".wp-content p.lead"],
    },
    ...(imgSrc ? { image: [{ "@type": "ImageObject", url: imgSrc, caption: update.imageAltText || resolvedHeadline }] } : {}),
  };

  const faqSchema = extractFaqSchema(update.content);
  const relatedBlogs = selectRelatedBlogs(allUpdates, update, lang, DEFAULT_FALLBACK_IMG, audience);
  const currentIdx = Array.isArray(allUpdates) ? allUpdates.findIndex((item) => item.id === update.id) : -1;
  const newerPost = currentIdx > 0 ? allUpdates[currentIdx - 1] : null;
  const olderPost = currentIdx >= 0 && currentIdx < allUpdates.length - 1 ? allUpdates[currentIdx + 1] : null;
  const shareUrl = `${siteConfig.url}${localizedPath}${update.isExclusive ? "?audience=app" : ""}`;

  return (
    <article className="bg-white dark:bg-slate-900 pt-8 md:pt-12 pb-24">
      <BlogReadingProgress />
      <BreadcrumbSchema
        items={[
          { name: homeBreadcrumbName, path: langPrefix || "/" },
          { name: blogsBreadcrumbName, path: `${langPrefix}/blogs` },
          { name: resolvedHeadline, path: localizedPath },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
        />
      )}
      <BlogPopupTrigger blogTitle={update.title} />
      <BlogMobileStickyBar
        blogSlug={expectedSlug}
        blogTitle={resolvedHeadline}
        canonicalUrl={shareUrl}
        isExclusive={Boolean(update.isExclusive)}
      />
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto max-w-4xl">
          {/* Back Navigation */}
          <Link
            href={`${langPrefix}/blogs${audience === "app" ? "?audience=app" : ""}`}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-400 transition-colors hover:text-orange-600"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Intelligence
          </Link>

          {/* Header */}
          <header className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className={cn("rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider", catColor)}>
                {update.category}
              </span>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                <time dateTime={publishedAt}>{formatBlogTimestampIst(publishedAt)}</time>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {readingMinutes} min read
              </div>
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white md:text-5xl uppercase">
              {resolvedHeadline}
            </h1>

            {update.tags && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {update.tags.split(',').slice(0, 5).map((tag, i) => (
                  <span key={i} className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold uppercase tracking-wider rounded-md">
                    {tag.trim()}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-y border-slate-100 dark:border-slate-800 py-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white font-black text-xs border border-slate-200 dark:border-slate-700">
                  DP
                </div>
                <div className="flex flex-col">
                  <Link href="/author/naresh-gohel" className="text-xs font-black uppercase tracking-tight text-slate-900 hover:text-orange-600 dark:text-white">Naresh Gohel</Link>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verified Analysis</span>
                </div>
              </div>
              <BlogShareStrip
                headline={resolvedHeadline}
                shareUrl={shareUrl}
                blogSlug={expectedSlug}
                position="top"
              />
            </div>
          </header>

          {/* Top Image */}
          {imgSrc && imgPos === "top" && (
            <div className="relative mt-6 aspect-[21/9] max-h-[420px] w-full overflow-hidden rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800">
              <Image
                src={imgSrc}
                alt={update.imageAltText || resolvedHeadline}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* Article Content */}
          {update.isExclusive ? (
            <div className="my-12 p-8 md:p-12 rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white border border-slate-800 shadow-2xl relative overflow-hidden text-center space-y-6">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-500 shadow-xl shadow-orange-600/20">
                <Lock className="h-8 w-8" />
              </div>
              <div className="max-w-2xl mx-auto space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest">
                  📱 Mobile App Exclusive Content
                </span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                  Unlock Full Insight in Dholera App
                </h2>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">
                  This spatial report and investor analysis is reserved exclusively for Dholera app users. Download the app to access interactive GIS maps, real-time plot updates, and offline PDF reports.
                </p>
              </div>
              <div className="pt-4 flex flex-wrap justify-center gap-4">
                <a 
                  href="/download" 
                  target="_blank" 
                  rel="noreferrer"
                  className="px-8 py-3.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-orange-600/30"
                >
                  Download for Android
                </a>
                <a 
                  href="https://apple.com/app-store" 
                  target="_blank" 
                  rel="noreferrer"
                  className="px-8 py-3.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-black uppercase tracking-widest border border-slate-700 transition-all"
                >
                  Download for iOS
                </a>
              </div>
            </div>
          ) : (
            <>
              <BlogTableOfContents headings={tocHeadings} />
              <ArticleBody content={update.content} />
              <div className="my-8">
                <DailyScheduleBanner compact />
              </div>
              {(newerPost || olderPost) && (
                <nav
                  aria-label="Adjacent intelligence briefings"
                  className="my-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {newerPost ? (
                    <Link
                      href={`${langPrefix}${getBlogPath(newerPost)}${audience === "app" || newerPost.isExclusive ? "?audience=app" : ""}`}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 hover:border-[#FF7A00] transition-colors"
                    >
                      <span className="block text-[10px] font-black uppercase tracking-widest text-[#FF7A00] mb-1">← Newer Briefing</span>
                      <span className="block text-sm font-bold text-slate-900 dark:text-white line-clamp-2">{newerPost.seoTitle || newerPost.title}</span>
                    </Link>
                  ) : <div />}
                  {olderPost && (
                    <Link
                      href={`${langPrefix}${getBlogPath(olderPost)}${audience === "app" || olderPost.isExclusive ? "?audience=app" : ""}`}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-right hover:border-[#FF7A00] transition-colors"
                    >
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Previous Briefing →</span>
                      <span className="block text-sm font-bold text-slate-900 dark:text-white line-clamp-2">{olderPost.seoTitle || olderPost.title}</span>
                    </Link>
                  )}
                </nav>
              )}
              <BlogShareStrip
                headline={resolvedHeadline}
                shareUrl={shareUrl}
                blogSlug={expectedSlug}
                position="bottom"
              />
              <BlogRateSheetLeadMagnet
                blogSlug={expectedSlug}
                blogTitle={resolvedHeadline}
                lang={lang}
              />
              <BlogConversionSection
                blogSlug={expectedSlug}
                blogTitle={resolvedHeadline}
                blogTags={update.tags || ""}
                lang={lang}
              />
              <BlogLeadMagnets
                blogTitle={update.title}
                relatedBlogs={relatedBlogs}
                lang={lang}
                audience={audience}
              />
              <BlogQuickLinks blogTitle={update.title} />
              <CommentSection updateId={update.id} />
            </>
          )}

          {/* Bottom Image */}
          {imgSrc && imgPos === "bottom" && (
            <div className="relative mt-12 aspect-[21/9] w-full overflow-hidden rounded-[2rem] shadow-2xl">
              <Image
                src={imgSrc}
                alt={update.imageAltText || resolvedHeadline}
                fill
                className="object-cover"
              />
            </div>
          )}

          <footer className="mt-16 border-t border-slate-100 pt-12 text-center">
            <h2 className="mb-6 text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              <Translate id="explore_intelligence_hubs" fallback="Explore Core Intelligence Hubs" />
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <Link
                href="/smart-city"
                className="rounded-full bg-slate-100 dark:bg-slate-800 px-6 py-3 font-bold uppercase tracking-widest text-slate-900 dark:text-white transition-colors hover:bg-orange-600 hover:text-white text-xs"
              >
                <Translate id="topic_dholera_facts" fallback="Dholera SIR Facts" />
              </Link>
              <Link
                href="/infrastructure"
                className="rounded-full bg-slate-100 dark:bg-slate-800 px-6 py-3 font-bold uppercase tracking-widest text-slate-900 dark:text-white transition-colors hover:bg-orange-600 hover:text-white text-xs"
              >
                <Translate id="topic_infrastructure" fallback="Expressway & Infrastructure" />
              </Link>
              <Link
                href="/tp-maps"
                className="rounded-full bg-slate-100 dark:bg-slate-800 px-6 py-3 font-bold uppercase tracking-widest text-slate-900 dark:text-white transition-colors hover:bg-orange-600 hover:text-white text-xs"
              >
                <Translate id="topic_tp_maps" fallback="TP Maps Guide" />
              </Link>
            </div>
            <h2 className="mb-6 text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              <Translate id="ready_to_invest" fallback="Ready to invest in Dholera SIR?" />
            </h2>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/#site-visit"
                className="rounded-full bg-[#FF7A00] px-10 py-4 font-black uppercase tracking-widest text-white transition-transform hover:scale-105 shadow-lg shadow-orange-600/10"
              >
                <Translate id="book_free_site_visit" fallback="Book Free Site Visit" />
              </Link>
              <Link
                href="/projects"
                className="rounded-full border-2 border-slate-900 px-10 py-4 font-black uppercase tracking-widest text-slate-900 dark:text-white transition-all hover:bg-white dark:hover:bg-slate-800 dark:bg-slate-900 hover:text-white"
              >
                <Translate id="view_verified_projects" fallback="View Verified Projects" />
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );
}
