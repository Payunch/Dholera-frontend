"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";

const LABELS = {
  en: {
    badge: "Related Intelligence",
    heading: "Continue Reading Related Blogs",
    viewAll: "View All Dholera Blogs",
  },
  gu: {
    badge: "સંબંધિત ધોલેરા સમાચાર",
    heading: "આ વિષય સંબંધિત અન્ય બ્લોગ્સ વાંચો",
    viewAll: "બધા ધોલેરા બ્લોગ્સ જુઓ",
  },
  hi: {
    badge: "संबंधित धोलेरा समाचार",
    heading: "इस विषय से जुड़े अन्य ब्लॉग्स पढ़ें",
    viewAll: "सभी धोलेरा ब्लॉग्स देखें",
  },
};

export function BlogLeadMagnets({
  relatedBlogs = [],
  lang = "en",
  audience = "web",
}) {
  const t = LABELS[lang] || LABELS.en;
  const langPrefix = lang && lang !== "en" ? `/${lang}` : "";
  const viewAllHref = audience === "app" ? `${langPrefix}/blogs?audience=app` : `${langPrefix}/blogs`;

  if (!Array.isArray(relatedBlogs) || relatedBlogs.length === 0) {
    return null;
  }

  return (
    <section className="my-10 pt-8 pb-4 border-t border-slate-200 dark:border-slate-800">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-[#FF7A00]">
            {t.badge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            {t.heading}
          </h2>
        </div>

        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#FF7A00] hover:underline"
        >
          <span>{t.viewAll}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {relatedBlogs.slice(0, 3).map((post) => (
          <Link
            key={post.id}
            href={post.href}
            className="group flex items-center gap-4 sm:gap-5 py-4 px-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            {post.imageUrl && (
              <div className="relative h-16 w-24 sm:h-20 sm:w-32 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5 text-[10px] font-bold uppercase tracking-wider">
                <span className="text-[#FF7A00]">{post.category || "News"}</span>
                {post.dateLabel && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">&bull;</span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3 w-3" />
                      {post.dateLabel}
                    </span>
                  </>
                )}
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#FF7A00] transition-colors line-clamp-2 leading-snug m-0">
                {post.title}
              </h3>

              {post.excerpt && (
                <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 line-clamp-1 m-0">
                  {post.excerpt}
                </p>
              )}
            </div>

            <ArrowRight className="h-5 w-5 shrink-0 text-[#FF7A00] transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </section>
  );
}
