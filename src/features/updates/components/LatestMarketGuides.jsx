"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, TrendingUp } from "lucide-react";
import { FALLBACK_MARKET_GUIDES } from "@/features/updates/guides";

const CONTEXT_BADGES = {
  "tp-maps": "TP1–TP6 & Rate Intelligence",
  projects: "Plotted Market & Pricing",
  infrastructure: "Corridor & Growth Guides",
};

const CONTEXT_SUBTITLES = {
  "tp-maps":
    "Compare latest Dholera SIR plot rates, town planning developments, and due-diligence checklists alongside official TP maps.",
  projects:
    "Review verified Dholera market trends, 7/12 title verification checklists, and zone-wise pricing insights before shortlisting a plot.",
  infrastructure:
    "See how expressway, airport, and semiconductor milestones translate into Dholera plot demand, resale momentum, and price guides.",
};

export function LatestMarketGuides({
  guides = [],
  currentPage = "tp-maps",
  title = "Latest Dholera Market & Price Guides",
  subtitle,
  tone = "auto",
  lang = "en",
}) {
  const isLightOnly = tone === "light";
  const resolvedGuides =
    Array.isArray(guides) && guides.length > 0
      ? guides.slice(0, 3)
      : FALLBACK_MARKET_GUIDES;
  const resolvedSubtitle =
    subtitle ||
    CONTEXT_SUBTITLES[currentPage] ||
    CONTEXT_SUBTITLES["tp-maps"];
  const contextBadge =
    CONTEXT_BADGES[currentPage] || "Dholera Market Intelligence";
  const viewAllHref = lang && lang !== "en" ? `/${lang}/blogs` : "/blogs";

  const sectionClass = isLightOnly
    ? "py-14 sm:py-16 bg-slate-50 border-t border-slate-200 text-slate-900"
    : "py-14 sm:py-16 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100";

  const headingClass = isLightOnly
    ? "text-2xl sm:text-3xl font-black tracking-tight text-slate-900"
    : "text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white";

  const subtitleClass = isLightOnly
    ? "text-sm text-slate-600 max-w-2xl mt-2 leading-relaxed"
    : "text-sm text-slate-600 dark:text-slate-300 max-w-2xl mt-2 leading-relaxed";

  const cardClass = isLightOnly
    ? "group flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#FF7A00] hover:-translate-y-1 transition-all duration-300"
    : "group flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#FF7A00] hover:-translate-y-1 transition-all duration-300";

  const mediaBgClass = isLightOnly
    ? "relative h-44 w-full bg-slate-100 overflow-hidden"
    : "relative h-44 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden";

  const cardTitleClass = isLightOnly
    ? "text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-[#FF7A00] transition-colors line-clamp-2 leading-snug"
    : "text-base sm:text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-[#FF7A00] transition-colors line-clamp-2 leading-snug";

  const excerptClass = isLightOnly
    ? "text-xs text-slate-600 leading-relaxed line-clamp-3"
    : "text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3";

  const footerClass = isLightOnly
    ? "mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-900 group-hover:text-[#FF7A00] transition-colors"
    : "mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-900 dark:text-white group-hover:text-[#FF7A00] transition-colors";

  const dateClass = isLightOnly
    ? "inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider"
    : "inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider";

  const categoryPillClass = isLightOnly
    ? "inline-block px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-100 text-[10px] font-black uppercase tracking-wider text-[#EA580C]"
    : "inline-block px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-500/20 text-[10px] font-black uppercase tracking-wider text-[#FF7A00]";

  return (
    <section aria-labelledby="latest-market-guides-heading" className={sectionClass}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#EA580C]">
              <TrendingUp className="h-3.5 w-3.5" />
              {contextBadge}
            </span>
            <h2 id="latest-market-guides-heading" className={`${headingClass} mt-1`}>
              {title}
            </h2>
            <p className={subtitleClass}>{resolvedSubtitle}</p>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#EA580C] hover:underline min-h-[44px]"
          >
            <span>View All Blogs →</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {resolvedGuides.map((guide) => (
            <Link
              key={guide.id || guide.href}
              href={guide.href || "/blogs"}
              className={cardClass}
            >
              <div className={mediaBgClass}>
                <img
                  src={guide.imageUrl || "/images/airportVision.webp"}
                  alt={guide.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className={categoryPillClass}>
                    {guide.category || "Market Guide"}
                  </span>
                  {guide.dateLabel && (
                    <span className={dateClass}>
                      <Calendar className="h-3 w-3" />
                      {guide.dateLabel}
                    </span>
                  )}
                </div>

                <h3 className={cardTitleClass}>{guide.title}</h3>

                {guide.excerpt && (
                  <p className={excerptClass}>{guide.excerpt}</p>
                )}

                <div className={footerClass}>
                  <span>Read Guide</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
