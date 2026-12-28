"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, PhoneCall, MessageCircle, ShieldCheck, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api";

const TP_ZONES = [
  "TP1 (Activation & Residential)",
  "TP2 (Industrial & Residential)",
  "TP3",
  "TP4",
  "TP5",
  "TP6",
  "Airport / Navagam Belt",
  "Not Sure - Need Guidance",
];

const BUDGET_OPTIONS = ["₹10L–₹20L", "₹20L–₹40L", "₹40L+"];

const PLOT_SIZE_OPTIONS = [
  "100–200 Sq.Yd",
  "200–500 Sq.Yd",
  "500–1000 Sq.Yd",
  "1000+ Sq.Yd / Industrial",
];

function getUtmParams() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    utm_content: params.get("utm_content") || "",
    utm_term: params.get("utm_term") || "",
    gclid: params.get("gclid") || "",
  };
}

export function BlogBuyerEnquiry({
  blogSlug = "",
  blogTitle = "",
  lang = "en",
  selectedProject = null,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredZone, setPreferredZone] = useState("");
  const [budget, setBudget] = useState("₹10L–₹20L");
  const [plotSize, setPlotSize] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (selectedProject) {
      if (selectedProject.tpZone) {
        setPreferredZone(selectedProject.tpZone);
      } else if (selectedProject.location) {
        setPreferredZone(selectedProject.location);
      }
      setSubmitted(false);
    }
  }, [selectedProject]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const normalizedPhone = phone.replace(/\D/g, "").replace(/^0+/, "");
    const cleanPhone =
      normalizedPhone.length === 12 && normalizedPhone.startsWith("91")
        ? normalizedPhone.slice(2)
        : normalizedPhone;

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!consentAccepted) {
      setError("Please accept the privacy policy and contact consent.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post("/leads/onboard", {
        name: trimmedName,
        phone: cleanPhone,
        source: "blog_inline_enquiry",
        preferred_language: lang,
        preferredZone: preferredZone || "Not Sure - Need Guidance",
        budget,
        plotSize: plotSize || "Not Specified",
        blogSlug,
        projectId: selectedProject?.id || null,
        consentAccepted: true,
        ...getUtmParams(),
      });

      if (res.data?.success) {
        setSubmitted(true);
        if (typeof window !== "undefined" && typeof window.gtag === "function") {
          window.gtag("event", "buyer_enquiry_submit", {
            event_category: "lead_generation",
            event_label: blogSlug || blogTitle,
            preferred_zone: preferredZone || "unspecified",
            budget,
            plot_size: plotSize || "unspecified",
            project_id: selectedProject?.id || "",
          });
        }
      } else {
        setError(res.data?.error || "Could not submit your enquiry. Please try again.");
      }
    } catch (err) {
      const apiMsg = err?.response?.data?.error;
      setError(apiMsg || "Unable to submit right now. Please call +91 82004 48270.");
    } finally {
      setSubmitting(false);
    }
  };

  const trackCallClick = () => {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "call_click", {
        event_category: "blog_conversion",
        event_label: blogSlug || blogTitle,
      });
    }
  };

  const trackWhatsappClick = () => {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "whatsapp_click", {
        event_category: "blog_conversion",
        event_label: blogSlug || blogTitle,
      });
    }
  };

  const waHref = `https://wa.me/919265496846?text=${encodeURIComponent(
    `Hello Dholera Platform, I read "${blogTitle || blogSlug}" and would like verified plot options & NA/Form-F details.`
  )}`;

  return (
    <section
      id="blog-buyer-enquiry"
      aria-label="Find Your Dholera Property"
      className="my-10 rounded-3xl border border-orange-200/80 dark:border-orange-900/50 bg-gradient-to-br from-orange-50/80 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 p-5 sm:p-8 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#FF7A00]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Direct Buyer Desk
          </span>
          <h2 className="mt-1 text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Find Your Dholera Property
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Get verified NA / Form-F plot sheets, exact TP locations, and all-inclusive pricing.
          </p>
        </div>
      </div>

      {selectedProject && (
        <div className="mb-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          Selected Property: <span className="font-black">{selectedProject.name}</span>
          {selectedProject.tpZone ? ` (${selectedProject.tpZone})` : ""}
        </div>
      )}

      {submitted ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-6 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            Enquiry Received
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            Our Dholera property desk has received your requirements. You will receive matching verified plot details and legal documents shortly.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              onClick={trackWhatsappClick}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
            >
              Submit Another Requirement
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#FF7A00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#FF7A00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Preferred Location / TP Zone
              </label>
              <select
                value={preferredZone}
                onChange={(e) => setPreferredZone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-[#FF7A00] focus:outline-none"
              >
                <option value="">Select TP zone</option>
                {TP_ZONES.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Required Plot Size
              </label>
              <select
                value={plotSize}
                onChange={(e) => setPlotSize(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-[#FF7A00] focus:outline-none"
              >
                <option value="">Select plot size</option>
                {PLOT_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Investment Budget
            </label>
            <div className="grid grid-cols-3 gap-2">
              {BUDGET_OPTIONS.map((opt) => {
                const active = budget === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setBudget(opt)}
                    className={`rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                      active
                        ? "border-[#FF7A00] bg-[#FF7A00] text-white shadow-sm"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-orange-300"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]"
            />
            <span>
              I agree to be contacted via phone or WhatsApp regarding verified Dholera properties and accept the{" "}
              <Link href="/privacy-policy" className="font-bold text-[#FF7A00] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 px-4 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A00] hover:bg-orange-600 disabled:opacity-60 px-6 py-3.5 text-xs sm:text-sm font-black uppercase tracking-wider text-white transition-all shadow-md shadow-orange-600/20"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Request Property Details</span>
              )}
            </button>

            <a
              href="tel:+918200448270"
              onClick={trackCallClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 px-5 py-3.5 text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white transition-colors"
            >
              <PhoneCall className="h-4 w-4 text-[#FF7A00]" />
              <span>Call Desk</span>
            </a>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              onClick={trackWhatsappClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3.5 text-xs font-black uppercase tracking-wider text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </form>
      )}
    </section>
  );
}
