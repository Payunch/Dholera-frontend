"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareButton({ title, text, url }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url,
        });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error("Error copying link", err);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="rounded-full border-2 border-slate-100 p-2 text-slate-400 transition-all hover:border-orange-600 hover:text-orange-600"
      title={copied ? "Link copied!" : "Share this article"}
      aria-label={copied ? "Link copied!" : "Share this article"}
    >
      {copied ? <Check className="h-5 w-5 text-emerald-600" /> : <Share2 className="h-5 w-5" />}
    </button>
  );
}
