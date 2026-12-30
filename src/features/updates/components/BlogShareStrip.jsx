"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";

function pushBlogShareEvent({ method, position, blogSlug, shareUrl }) {
  if (typeof window !== "undefined" && Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: "blog_share",
      method,
      position,
      blog_slug: blogSlug,
      share_url: shareUrl,
    });
  }
}

export function BlogShareStrip({
  headline = "",
  shareUrl = "",
  blogSlug = "",
  position = "top",
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const whatsappText = `${headline} — ${shareUrl}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  const xShareHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(headline)}&url=${encodeURIComponent(shareUrl)}`;
  const linkedInShareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  const handleCopyLink = async () => {
    let copiedOk = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        copiedOk = true;
      }
    } catch {
      copiedOk = false;
    }

    if (!copiedOk && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copiedOk = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copiedOk = false;
      }
    }

    if (copiedOk) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    }

    pushBlogShareEvent({
      method: "copy",
      position,
      blogSlug,
      shareUrl,
    });
  };

  const isBottom = position === "bottom";

  return (
    <div
      data-blog-share-strip={position}
      className={
        isBottom
          ? "my-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-y border-slate-200 dark:border-slate-800 py-4"
          : "flex flex-wrap items-center gap-2"
      }
    >
      {isBottom && (
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
          <Share2 className="h-4 w-4 text-[#FF7A00]" />
          <span>Share This Dholera Report</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappShareHref}
          target="_blank"
          rel="noopener noreferrer"
          data-analytics-skip-global="true"
          onClick={() =>
            pushBlogShareEvent({
              method: "whatsapp",
              position,
              blogSlug,
              shareUrl,
            })
          }
          aria-label="Share on WhatsApp"
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-white transition-colors shadow-sm"
        >
          <MessageCircle className="h-3.5 w-3.5 fill-current" />
          <span>Share on WhatsApp</span>
        </a>

        <a
          href={xShareHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            pushBlogShareEvent({
              method: "x",
              position,
              blogSlug,
              shareUrl,
            })
          }
          aria-label="Share on X"
          className="inline-flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-[#FF7A00] hover:text-[#FF7A00] px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 transition-colors"
        >
          <span>X</span>
        </a>

        <a
          href={linkedInShareHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            pushBlogShareEvent({
              method: "linkedin",
              position,
              blogSlug,
              shareUrl,
            })
          }
          aria-label="Share on LinkedIn"
          className="inline-flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-[#FF7A00] hover:text-[#FF7A00] px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 transition-colors"
        >
          <span>LinkedIn</span>
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Copy article link"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-[#FF7A00] hover:text-[#FF7A00] px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
