"use client";

import React, { useEffect, useState } from 'react';
import Link from "next/link";
import { ArrowRight, TrendingUp, Search, Lock } from "lucide-react";
import Image from "next/image";
import { SITE_BASE_URL } from "@/lib/api";
import { format } from "date-fns";
import { useLanguage } from '@/providers/LanguageProvider';
import { getBlogPath } from "@/lib/blogSlug";
import { formatBlogTimestampIst } from "@/lib/dateFormat";
import { DailyScheduleBanner } from "@/features/updates/components/DailyScheduleBanner";
import { AppEarlyAccessBanner } from "@/features/updates/components/AppEarlyAccessBanner";
import { trackSearchIntent } from "@/lib/webAnalytics";

function sanitizeExcerpt(content) {
  if (!content) return "";
  return content
    .replace(/<[^>]*>?/gm, '')
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\|[^\n]+\|/g, '')
    .replace(/#{1,6}\s+[^\n]+/g, '')
    .replace(/\*{1,3}([^\*]+)\*{1,3}/g, '$1')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

function cleanCategoryBadge(category) {
  if (!category) return "News";
  const primary = category.split(',')[0].trim();
  return primary.replace(/&amp;/g, '&').replace(/_/g, ' ');
}

const CATEGORIES = [
  { label: 'All News', slug: 'all' },
  { label: 'Infrastructure', slug: 'infrastructure' },
  { label: 'Investment', slug: 'investment' },
  { label: 'Industrial & Planning', slug: 'industrial' },
  { label: 'Connectivity', slug: 'connectivity' },
];

export default function BlogsClient({ initialUpdates, hasError, lang = 'en', audience }) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const topicQuickLinks = [
    { label: t('topic_tp_maps') || 'TP Maps', href: '/tp-maps' },
    { label: t('topic_dholera_facts') || 'Dholera SIR Facts', href: '/smart-city' },
    { label: t('topic_infrastructure') || 'Infrastructure', href: '/infrastructure' },
    { label: t('topic_airport') || 'Airport', href: '/airport' },
    { label: t('nav_investment_guide') || 'Investment Guide', href: '/investment-guide' },
    { label: t('topic_editorial_standards') || 'Editorial Standards', href: '/editorial-policy' },
  ];

  const filteredBlogs = (initialUpdates || []).filter((blog) => {
    const postCategory = (blog.category || '').toLowerCase();
    const postTitle = (blog.title || '').toLowerCase();
    const postExcerpt = (blog.excerpt || sanitizeExcerpt(blog.content) || '').toLowerCase();
    const postContent = (blog.content || '').toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    // Category filter: normalize both article category and filter state
    const matchesCategory =
      selectedCategory === 'all' ||
      postCategory.includes(selectedCategory.toLowerCase()) ||
      (selectedCategory === 'industrial' && (
        postCategory.includes('plan') ||
        postCategory.includes('industr') ||
        postCategory.includes('scheme') ||
        postCategory.includes('development')
      )) ||
      (selectedCategory === 'connectivity' && (
        postCategory.includes('connect') ||
        postCategory.includes('expressway') ||
        postCategory.includes('airport') ||
        postCategory.includes('logistic')
      ));

    // Search input filter
    const matchesSearch =
      !query ||
      postTitle.includes(query) ||
      postExcerpt.includes(query) ||
      postCategory.includes(query) ||
      postContent.includes(query);

    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    const timer = setTimeout(() => {
      trackSearchIntent(trimmed, {
        category: selectedCategory,
        resultsCount: filteredBlogs.length,
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, filteredBlogs.length]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
      {/* SEO Hero Header */}
      <section className="bg-white dark:bg-slate-900/70 border-b border-slate-100 dark:border-slate-800 pt-10 pb-8 md:pt-14 md:pb-10">
        <div className="container mx-auto px-4 md:px-8 max-w-[1600px] space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#FF7A00]">
            <span>{t('intelligence_feed_title') || 'Intelligence Feed'}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight max-w-4xl">
            {t('blogs_header_title') || 'Dholera news, infrastructure updates and planning analysis'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            {t('blogs_header_desc') || 'Follow dated coverage of Dholera SIR infrastructure, industrial announcements, planning, policy and property due diligence.'}
          </p>

          {/* Topic Quick-Links */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {topicQuickLinks.map((topic) => (
              <Link
                key={topic.href}
                href={topic.href}
                className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:border-[#FF7A00] hover:text-[#FF7A00] transition-colors"
              >
                {topic.label}
              </Link>
            ))}
          </div>

          <div className="space-y-5">
            <AppEarlyAccessBanner />
            <DailyScheduleBanner />
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="sticky top-20 z-[140] bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 py-4 sm:py-5">
        <div className="container mx-auto px-4 md:px-8 max-w-[1600px] flex flex-row items-center justify-between gap-2.5 sm:gap-4">
          {/* Category Combo Box */}
          <select
            aria-label="Filter news by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-[44%] sm:w-60 shrink-0 px-3.5 sm:px-5 py-3 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white focus:outline-none focus:border-[#FF7A00] cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.label}
              </option>
            ))}
          </select>

          {/* Search Box */}
          <div className="relative flex-1 min-w-0 sm:max-w-md">
            <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text"
              placeholder={t?.('search_placeholder') || 'Search intelligence...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 sm:pl-11 pr-4 py-3 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF7A00]"
            />
          </div>
        </div>
      </section>

      {/* Grid Content */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 md:px-8 max-w-[1600px]">
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              {t('intelligence_feed_subtitle') || 'Live updates from India\'s first smart city'}
            </h2>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {filteredBlogs.length} {filteredBlogs.length === 1 ? 'Report' : 'Reports'}
            </span>
          </div>
          
          {hasError ? (
            <div className="py-24 text-center">
              <p className="text-sm font-black uppercase tracking-widest text-red-500">
                {t('feed_offline_notice') || "Intelligence feed is temporarily unavailable. Please retry shortly."}
              </p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="py-24 text-center space-y-3">
              <p className="text-sm font-black uppercase tracking-widest text-slate-400">
                {t('no_records_found') || "No intelligence posts found matching this category or search filter."}
              </p>
              <button
                type="button"
                onClick={() => { setSelectedCategory("all"); setSearchQuery(""); }}
                className="px-6 py-2.5 rounded-full bg-orange-600 text-white text-xs font-black uppercase tracking-wider"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
              {filteredBlogs.map(post => {
                const DEFAULT_FALLBACK_IMG = "https://res.cloudinary.com/dhf36t4vw/image/upload/v1794806547/dholera/images/dholera-expressway-land-2026-corridor-cover-nov16.jpg";

                let imgSrc = post.imageUrl 
                  ? (
                      post.imageUrl.startsWith("http") ? post.imageUrl : 
                      post.imageUrl.startsWith("/uploads/") ? `${SITE_BASE_URL}${post.imageUrl}` :
                      post.imageUrl
                    )
                  : null;

                if (!imgSrc || imgSrc.includes("dholerahub.com")) {
                  const contentMatch = post.content ? post.content.match(/<img[^>]+src=["']([^"']+)["']/i) : null;
                  imgSrc = (contentMatch && !contentMatch[1].includes("dholerahub.com")) ? contentMatch[1] : DEFAULT_FALLBACK_IMG;
                }

                const excerpt = sanitizeExcerpt(post.content);
                const badge = cleanCategoryBadge(post.category);
                const baseHref = post.lang
                  ? getBlogPath(post)
                  : getBlogPath({ ...post, lang });
                const postHref =
                  audience === "app" || post.isExclusive
                    ? `${baseHref}?audience=app`
                    : baseHref;

                return (
                  <Link 
                    key={post.id} 
                    href={postHref}
                    className="group flex flex-col bg-white dark:bg-slate-900 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 dark:border-slate-800 transition-all duration-500 hover:shadow-2xl dark:hover:shadow-black/100 hover:border-[#FF7A00] hover:-translate-y-2 overflow-hidden"
                  >
                    {imgSrc && (
                      <div className="relative h-72 md:h-80 w-full bg-white dark:bg-slate-950 overflow-hidden">
                        <Image 
                          src={imgSrc}
                          alt={post.imageAltText || post.title}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-1000"
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                        <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/0 transition-colors duration-500" />
                      </div>
                    )}
                    
                    <div className="p-8 md:p-10 flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[#FF7A00] px-3 py-1 bg-orange-50 dark:bg-orange-950/10 rounded-lg border border-orange-100/50 dark:border-orange-500/20 self-start">
                              {badge}
                            </span>
                            {post.isExclusive && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-amber-500 px-2.5 py-1 bg-amber-500/10 rounded-lg border border-amber-500/20">
                                <Lock className="h-2.5 w-2.5" /> App Exclusive
                              </span>
                            )}
                          </div>
                          {post.author && (
                            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 capitalize">
                              By {post.author}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                          <TrendingUp className="h-3 w-3" />
                          {formatBlogTimestampIst(post.publishedAt || post.createdAt)}
                        </div>
                      </div>

                      <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white uppercase leading-snug group-hover:text-[#FF7A00] transition-colors duration-300 line-clamp-3 mb-6">
                        {post.title}
                      </h3>

                      {excerpt && (
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 mb-10 opacity-80 group-hover:opacity-100 transition-opacity">
                          {excerpt}...
                        </p>
                      )}

                      <div className="mt-auto pt-8 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white group-hover:text-[#FF7A00] transition-all duration-300">
                        <span>Read Analysis</span>
                        <ArrowRight className="h-4 w-4 transform group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          
        </div>
      </section>

    </div>
  );
}
