"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, PhoneCall, MessageCircle, ShieldCheck, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api";

const BUDGET_OPTIONS = [
  "₹10L–₹20L",
  "₹20L–₹40L",
  "₹40L+",
  "Price on Request / Flexible",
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

export function ProjectBuyerEnquiry({ project }) {
  const categories = Array.isArray(project?.plotSizeCategories)
    ? project.plotSizeCategories
    : [];

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plotCategory, setPlotCategory] = useState("");
  const [budget, setBudget] = useState("Price on Request / Flexible");
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
    const cleanPhone =
      digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;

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
        source: "project_detail_enquiry",
        projectId: project?.id || null,
        projectSlug: project?.slug || "",
        plotCategory: plotCategory || "General Enquiry",
        preferredZone: project?.tpZone || project?.location || "",
        budget,
        consentAccepted: true,
        ...getUtmParams(),
      });

      if (res.data?.success) {
        setSubmitted(true);
        if (typeof window !== "undefined" && typeof window.gtag === "function") {
          window.gtag("event", "project_enquiry_submit", {
            event_category: "lead_generation",
            project_slug: project?.slug || "",
            project_id: project?.id || "",
            plot_category: plotCategory || "General Enquiry",
            budget,
          });
        }
      } else {
        setError(res.data?.error || "Could not submit enquiry. Please try again.");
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
      window.gtag("event", "project_call_click", {
        event_category: "project_conversion",
        project_slug: project?.slug || "",
        project_id: project?.id || "",
      });
    }
  };

  const trackWhatsappClick = () => {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "project_whatsapp_click", {
        event_category: "project_conversion",
        project_slug: project?.slug || "",
        project_id: project?.id || "",
      });
    }
  };

  const waHref = `https://wa.me/919265496846?text=${encodeURIComponent(
    project?.whatsappText ||
      `Hello Dholera Platform, I would like verified details and current availability for ${project?.name || project?.slug}.`
  )}`;

  return (
    <section
      id="project-buyer-enquiry"
      aria-label="Project Enquiry"
      className="rounded-[2.5rem] border border-orange-200/80 dark:border-orange-900/50 bg-gradient-to-br from-orange-50/70 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#FF7A00]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Project Enquiry Desk
        </span>
        <h3 className="mt-1 font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
          Request Details for {project?.name}
        </h3>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Request developer confirmation on current pricing, plot availability, and legal documents.
        </p>
      </div>

      {submitted ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-6 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
          <h4 className="text-base font-black text-slate-900 dark:text-white">
            Project Enquiry Received
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Our desk has logged your enquiry for {project?.name}. We will share verified status and availability updates shortly.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            Submit Another Enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#FF7A00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#FF7A00] focus:outline-none"
              />
            </div>
          </div>

          {categories.length > 0 && (
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Preferred Plot Category (Optional)
              </label>
              <select
                value={plotCategory}
                onChange={(e) => setPlotCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#FF7A00] focus:outline-none"
              >
                <option value="">Any / Not Decided</option>
                {categories.map((c) => (
                  <option key={c.category} value={c.category}>
                    {c.category} ({c.carpetSqYd} sq. yd. carpet)
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Selecting a plot category indicates your preference only and does not confirm current plot availability.
              </p>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Budget Range
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#FF7A00] focus:outline-none"
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]"
            />
            <span>
              I agree to be contacted regarding {project?.name} and accept the{" "}
              <Link href="/privacy-policy" className="font-bold text-[#FF7A00] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF7A00] hover:bg-orange-600 disabled:opacity-60 px-5 py-3.5 text-xs font-black uppercase tracking-wider text-white transition-all shadow-md shadow-orange-600/20"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <span>Request Project Details</span>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <a
              href="tel:+918200448270"
              onClick={trackCallClick}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 px-3 py-2.5 text-[11px] font-black uppercase tracking-wider text-slate-900 dark:text-white transition-colors"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#FF7A00]" />
              <span>Call Desk</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              onClick={trackWhatsappClick}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-2.5 text-[11px] font-black uppercase tracking-wider text-white transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </form>
      )}
    </section>
  );
}
