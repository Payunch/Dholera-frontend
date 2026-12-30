"use client";

import React from "react";
import { FileSpreadsheet, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { trackWhatsAppClick } from "@/lib/conversionTracking";
import { trackCustomEvent } from "@/components/common/Analytics";

export function BlogMobileStickyBar({
  blogSlug = "",
  blogTitle = "",
  canonicalUrl = "",
  isExclusive = false,
}) {
  const whatsappDigits = (siteConfig.contact.whatsapp || "919265496846").replace(/\D/g, "");
  const resolvedUrl =
    canonicalUrl ||
    (blogSlug ? `${siteConfig.url}/blogs/${blogSlug}` : siteConfig.url);

  const whatsappMessage = `Hi Naresh, I am reading "${blogTitle || "Dholera SIR Guide"}" (${resolvedUrl}) and want to book a free Dholera SIR site visit & get TP1-TP6 rates.`;
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleRateSheetClick = () => {
    trackCustomEvent("blog_sticky_rate_sheet_click", {
      blog_slug: blogSlug,
      blog_title: blogTitle,
    });

    if (typeof window !== "undefined") {
      if (!isExclusive) {
        window.dispatchEvent(new CustomEvent("openBlogRateSheetMagnet"));
      } else {
        window.dispatchEvent(new CustomEvent("openLeadModal"));
      }
    }
  };

  const handleWhatsAppClick = () => {
    trackWhatsAppClick("blog_sticky_bar", {
      property_name: blogTitle || blogSlug,
    });
  };

  return (
    <div
      data-blog-mobile-sticky-bar="true"
      className="sm:hidden fixed bottom-0 left-0 right-0 z-[155] bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center gap-2 shadow-[0_-8px_30px_rgba(0,0,0,0.6)]"
    >
      <button
        type="button"
        onClick={handleRateSheetClick}
        aria-label="Get TP1–TP6 Rate Sheet"
        className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl bg-[#FF7A00] hover:bg-orange-600 text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-600/30 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] transition-all text-center cursor-pointer"
      >
        <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
        <span>Get TP1–TP6 Rate Sheet</span>
      </button>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        data-analytics-skip-global="true"
        onClick={handleWhatsAppClick}
        aria-label="WhatsApp Site Visit"
        className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-emerald-600/30 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-all text-center"
      >
        <MessageCircle className="h-3.5 w-3.5 shrink-0 fill-current" />
        <span>WhatsApp Site Visit</span>
      </a>
    </div>
  );
}
