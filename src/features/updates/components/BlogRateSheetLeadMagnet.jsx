"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  MessageCircle,
  X,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { siteConfig } from "@/config/site";
import { useLead } from "@/providers/LeadProvider";
import { trackFormSubmission, trackWhatsAppClick } from "@/lib/conversionTracking";
import { getLeadAttributionPayload } from "@/lib/webAnalytics";

const DISMISS_KEY = "dholera_rate_sheet_magnet_dismissed_at";
const SUBMITTED_KEY = "dholera_rate_sheet_magnet_submitted";
const DISMISS_TTL_MS = 7 * 86400 * 1000;

function readStoredVerifiedLead() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("verifiedLead");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function wasDismissedRecently() {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

function wasAlreadySubmitted() {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.localStorage.getItem(SUBMITTED_KEY) === "1" ||
      window.sessionStorage.getItem(SUBMITTED_KEY) === "1"
    );
  } catch {
    return false;
  }
}

function isBlogPopupModalOpen() {
  if (typeof document === "undefined") return false;
  return Boolean(document.querySelector('[data-blog-popup-modal="true"]'));
}

function suppressBlogPopupModal() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem("blog_lead_popup_dismissed", "true");
  } catch {
    // Ignore storage errors
  }
}

export function BlogRateSheetLeadMagnet({
  blogSlug = "",
  blogTitle = "",
  lang = "en",
}) {
  const { verifiedLead } = useLead();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const isOpenRef = useRef(false);
  const autoTriggeredRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const prefillFromLead = useCallback(() => {
    const storedLead = verifiedLead || readStoredVerifiedLead();
    if (!storedLead) return;

    setName((prev) => (prev ? prev : storedLead.name || ""));
    setPhone((prev) => {
      if (prev) return prev;
      const digits = String(storedLead.phone || "")
        .replace(/\D/g, "")
        .replace(/^0+/, "");
      return digits.length === 12 && digits.startsWith("91")
        ? digits.slice(2)
        : digits.slice(0, 10);
    });
  }, [verifiedLead]);

  const openMagnet = useCallback(() => {
    suppressBlogPopupModal();
    prefillFromLead();
    setError("");
    setIsOpen(true);
  }, [prefillFromLead]);

  useEffect(() => {
    let rafId = null;

    const checkScrollDepth = () => {
      rafId = null;
      if (
        isOpenRef.current ||
        autoTriggeredRef.current ||
        wasDismissedRecently() ||
        wasAlreadySubmitted() ||
        isBlogPopupModalOpen()
      ) {
        return;
      }

      const scrollHeight = document.documentElement?.scrollHeight || 0;
      if (scrollHeight <= 0) return;

      const depth = (window.scrollY + window.innerHeight) / scrollHeight;
      if (depth >= 0.5) {
        autoTriggeredRef.current = true;
        openMagnet();
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(checkScrollDepth);
    };

    const handleManualOpen = () => {
      autoTriggeredRef.current = true;
      openMagnet();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("openBlogRateSheetMagnet", handleManualOpen);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("openBlogRateSheetMagnet", handleManualOpen);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [openMagnet]);

  const handleClose = () => {
    setIsOpen(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const digitsOnly = phone.replace(/\D/g, "").replace(/^0+/, "");
    const cleanPhone =
      digitsOnly.length === 12 && digitsOnly.startsWith("91")
        ? digitsOnly.slice(2)
        : digitsOnly;

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const notes = `Requested 2026 TP1–TP6 Rate Sheet + 7/12 Checklist from blog: ${blogSlug || blogTitle}`;
      await apiClient.post("/leads", {
        name: trimmedName,
        phone: cleanPhone,
        source: "Blog 50% Rate Sheet Magnet",
        notes,
        preferred_language: lang,
        ...getLeadAttributionPayload("organic"),
      });

      suppressBlogPopupModal();
      try {
        window.localStorage.setItem(SUBMITTED_KEY, "1");
        window.sessionStorage.setItem(SUBMITTED_KEY, "1");
      } catch {
        // Ignore storage errors
      }

      trackFormSubmission({
        name: trimmedName,
        phone: cleanPhone,
        source: "blog_rate_sheet_magnet",
        property_name: blogTitle || blogSlug,
        value: 200,
        currency: "INR",
      });

      setSubmitted(true);
    } catch (err) {
      const apiError =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Unable to send right now. Please try again or connect on WhatsApp.";
      setError(apiError);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const whatsappDigits = (siteConfig.contact.whatsapp || "919265496846").replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Hi Naresh, I just requested the 2026 TP1–TP6 Rate Sheet + 7/12 Checklist while reading "${blogTitle || blogSlug}". Please share the latest PDF on WhatsApp.`
  )}`;

  return (
    <aside
      role="dialog"
      aria-label="2026 TP1–TP6 Rate Sheet + 7/12 Checklist"
      data-blog-rate-sheet-magnet="true"
      className="fixed bottom-[4.5rem] left-3 right-3 sm:left-auto sm:right-6 sm:bottom-48 sm:w-full sm:max-w-sm z-[160] rounded-2xl border border-orange-500/35 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl p-4 sm:p-5 text-slate-900 dark:text-white animate-in slide-in-from-bottom-4 duration-300"
    >
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close rate sheet offer"
        className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>

      {submitted ? (
        <div className="space-y-3 pr-4">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <h3 className="text-sm font-black uppercase tracking-tight">
              Rate Sheet &amp; 7/12 Checklist Sent!
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Your request is verified. Open the TP maps &amp; price documents directly or message Naresh on WhatsApp for instant PDF delivery.
          </p>
          <div className="flex flex-col gap-2 pt-1">
            <Link
              href="/pdf?search=TP&trigger=true"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A00] hover:bg-orange-600 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Open TP1–TP6 PDF Vault</span>
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-skip-global="true"
              onClick={() =>
                trackWhatsAppClick("blog_rate_sheet_magnet", {
                  property_name: blogTitle || blogSlug,
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4 fill-current" />
              <span>Receive on WhatsApp</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="pr-6 space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 border border-orange-500/25 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#FF7A00]">
              <FileSpreadsheet className="h-3 w-3" />
              Free Investor Kit
            </span>
            <h3 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white leading-snug">
              2026 TP1–TP6 Rate Sheet + 7/12 Checklist
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Get instant WhatsApp &amp; PDF access to verified TP1–TP6 sq.yd rates and the 7/12 + Form-F legal verification checklist.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <input
              type="text"
              required
              aria-label="Full Name"
              placeholder="Your Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#FF7A00] focus:outline-none"
            />
            <input
              type="tel"
              required
              inputMode="numeric"
              aria-label="10-digit mobile number"
              placeholder="10-Digit WhatsApp Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#FF7A00] focus:outline-none"
            />

            {error && (
              <div
                role="alert"
                className="flex items-start gap-1.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-2.5 py-2 text-[11px] font-semibold text-red-700 dark:text-red-300"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A00] hover:bg-orange-600 disabled:opacity-60 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors shadow-md shadow-orange-600/20 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <span>Get Rate Sheet + Checklist</span>
              )}
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
