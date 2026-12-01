"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Calendar,
  BookOpen,
  ShieldCheck,
  Car
} from "lucide-react";

const LABELS = {
  en: {
    badge: "Related Intelligence • Continue Reading",
    heading: "Recommended Dholera Blogs For This Topic",
    subPrefix: "Curated reports and ground updates related to",
    readMore: "Read Full Report",
    footerLeft: "Verified Dholera SIR Intelligence",
    footerLink: "Explore All Dholera Blogs",
    visitCab: "Book Weekend Site Visit Cab",
  },
  gu: {
    badge: "સંબંધિત ધોલેરા સમાચાર • વધુ વાંચો",
    heading: "આ વિષય સંબંધિત અન્ય મહત્વપૂર્ણ બ્લોગ્સ",
    subPrefix: "તમે વાંચી રહ્યા છો તે લેખને લગતા ખાસ રિપોર્ટ્સ:",
    readMore: "પૂરો રિપોર્ટ વાંચો",
    footerLeft: "ચકાસાયેલ ધોલેરા SIR માહિતી",
    footerLink: "બધા ધોલેરા બ્લોગ્સ જુઓ",
    visitCab: "સાઇટ વિઝિટ કેબ બુક કરો",
  },
  hi: {
    badge: "संबंधित धोलेरा समाचार • आगे पढ़ें",
    heading: "इस विषय से जुड़े अन्य महत्वपूर्ण ब्लॉग्स",
    subPrefix: "आप जो लेख पढ़ रहे हैं उससे संबंधित प्रमुख रिपोर्ट्स:",
    readMore: "पूरी रिपोर्ट पढ़ें",
    footerLeft: "सत्यापित धोलेरा SIR जानकारी",
    footerLink: "सभी धोलेरा ब्लॉग्स देखें",
    visitCab: "साइट विज़िट कैब बुक करें",
  },
};

export function BlogLeadMagnets({
  blogTitle = "Dholera Smart City Update",
  relatedBlogs = [],
  lang = "en",
}) {
  const t = LABELS[lang] || LABELS.en;

  if (!Array.isArray(relatedBlogs) || relatedBlogs.length === 0) {
    return null;
  }

  return (
    <section className="my-14 space-y-8 rounded-[2.5rem] border border-orange-500/20 bg-gradient-to-b from-slate-900 via-slate-950 to-black p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
      {/* Glow decorations */}
      <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-orange-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-[11px] font-black uppercase tracking-widest text-orange-400">
          <Sparkles className="h-3.5 w-3.5" />
          {t.badge}
        </div>
        <h3 className="mt-3 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white leading-tight">
          {t.heading}
        </h3>
        <p className="mt-2 text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
          {t.subPrefix} <span className="text-white font-semibold">&ldquo;{blogTitle}&rdquo;</span>
        </p>
      </div>

      {/* Grid of 3 Contextually Related Blogs */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
        {relatedBlogs.slice(0, 3).map((post) => (
          <Link
            key={post.id}
            href={post.href}
            className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden backdrop-blur-md transition-all hover:border-orange-500/50 hover:bg-slate-900/95 hover:shadow-xl hover:shadow-orange-500/10"
          >
            <div>
              {post.imageUrl && (
                <div className="relative h-36 w-full overflow-hidden bg-slate-800">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-orange-600/90 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                    {post.category || "Update"}
                  </span>
                </div>
              )}

              <div className="p-5 space-y-2.5">
                {post.dateLabel && (
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <Calendar className="h-3 w-3 text-orange-400" />
                    <span>{post.dateLabel}</span>
                  </div>
                )}

                <h4 className="text-base font-black tracking-tight text-white group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug">
                  {post.title}
                </h4>

                {post.excerpt && (
                  <p className="text-xs text-slate-300 leading-relaxed font-normal line-clamp-3">
                    {post.excerpt}
                  </p>
                )}
              </div>
            </div>

            <div className="px-5 pb-5 pt-2">
              <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 group-hover:bg-orange-600 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-all">
                <BookOpen className="h-3.5 w-3.5" />
                {t.readMore}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="relative z-10 pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 text-[11px] text-slate-300 font-medium">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>{t.footerLeft}</span>
          <span>&bull;</span>
          <Link href="/blogs" className="text-white hover:text-orange-400 hover:underline font-bold">
            {t.footerLink} &rarr;
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Car className="h-4 w-4 text-orange-400" />
          <Link href="/#site-visit" className="text-orange-400 hover:underline font-bold">
            {t.visitCab} &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
