"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  MapPin,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { siteConfig } from "@/config/site";
import PLOT_SCHEDULE_SOURCE from "./plotSchedule.json";
import { LatestMarketGuides } from "@/features/updates/components/LatestMarketGuides";

const SOURCE_RECORD_COUNT = 16;
const PLOT_SCHEDULE = PLOT_SCHEDULE_SOURCE.rows;
const PLOT_SCHEDULE_PRINTED_TOTALS = PLOT_SCHEDULE_SOURCE.printedTotals;
const ADVISORY_PHONE_DIGITS = siteConfig.contact.phone.replace(/\D/g, "");
const ADVISORY_CALL_URL = `tel:${siteConfig.contact.phone}`;
const ADVISORY_WHATSAPP_URL = `https://wa.me/${ADVISORY_PHONE_DIGITS}`;

const PROJECT_VISUALS = [
  {
    title: "Proposed Plot Layout",
    image: "/images/navagam/proposed-plot-layout.png",
    alt: "Illustrative proposed plot layout and amenity plan for Navagam Aero Vista",
    description: "An overview of the proposed plot arrangement, internal roads and amenity areas. Final layout approval remains subject to the relevant authorities.",
  },
  {
    title: "Dholera SIR Planning Context",
    image: "/images/navagam/dholera-sir-master-plan.png",
    alt: "Illustrative regional Dholera SIR master plan",
    description: "Regional planning context only; it does not show the project parcel boundaries or confirm that planned infrastructure is complete.",
  },
];

const SOURCE_RECORD_GROUPS = [
  {
    category: "na",
    title: "NA orders & revenue records",
    detail: "Collector permissions and closed 7/12 extracts for the two surveyed parcels.",
    count: 6,
  },
  {
    category: "survey",
    title: "City Survey & measurement",
    detail: "Property-card references and the DILR mapni sheet for Survey Nos. 32 and 38.",
    count: 4,
  },
  {
    category: "title",
    title: "Title search reports",
    detail: "Separate title-search and clearance reports for NA32 and NA38.",
    count: 2,
  },
  {
    category: "layout",
    title: "Layout, area & correspondence",
    detail: "Area schedules, proposed layout material and architect/engineer liaison updates.",
    count: 4,
  },
];

const PLOT_TIERS = [
  {
    tier: "compact",
    badge: "250 Sq. Yds Super Built-Up",
    name: "Compact Villa Plot",
    dimsM: "7.79m × 16.50m",
    dimsF: "25'7\" × 54'1\"",
    carpet: "128.54 sq. m. (153.73 sq. yds)",
    sbu: "209 sq. m. (250 sq. yds)",
  },
  {
    tier: "mid",
    badge: "282 Sq. Yds Super Built-Up",
    name: "Corner / Mid-Size Plot",
    dimsM: "9.04m × 16.50m",
    dimsF: "29'8\" × 54'1\"",
    carpet: "144.88 sq. m. (173.28 sq. yds)",
    sbu: "236 sq. m. (282 sq. yds)",
  },
  {
    tier: "boulevard",
    badge: "600 Sq. Yds Super Built-Up",
    name: "Premium Boulevard Plot",
    dimsM: "13.70m × 22.50m",
    dimsF: "44'11\" × 73'10\"",
    carpet: "308.25 sq. m. (368.67 sq. yds)",
    sbu: "502 sq. m. (600 sq. yds)",
  },
  {
    tier: "estate",
    badge: "640–735 Sq. Yds Super Built-Up",
    name: "Large Estate Plot",
    dimsM: "14.82m–16.68m × 22.50m",
    dimsF: "48'7\"–54'9\" × 73'10\"",
    carpet: "329.10–377.71 sq. m. (393.60–451.74 sq. yds)",
    sbu: "536–615 sq. m. (640–735 sq. yds)",
  },
];

const FAQS = [
  {
    q: "Why does the revenue record show 50,478 sq. m. while the brochure mentions ~51,003 sq. m.?",
    a: "Certified Gujarat Revenue & City Survey records sum Survey No. 32 (28,924.00 sq. m.) and Survey No. 38 (21,554.00 sq. m.) to exactly 50,478.00 sq. m. (~60,371 sq. yds / ~12.47 acres). The project brochure uses a rounded gross layout reference (~51,003 sq. m. / ~61,000 sq. yds). The parcel-area basis and the proposed plot schedule are shown separately on this page; verify the latest signed records before relying on an aggregate.",
  },
  {
    q: "What is the Collector NA and City Survey status of both parcels?",
    a: "Both parcels hold active Section 65 Non-Agricultural orders under the Gujarat Land Revenue Code, 1879: Survey No. 32 (NA32) holds Multipurpose Use Order 5964/07/13/043/2025 (06/10/2025), and Survey No. 38 (NA38) holds Residential Use Order 2437/07/13/043/2025 (01/05/2025). Rural 7/12 extracts are closed and migrated to City Survey Property Cards NA32 & NA38 (Sheet NA99, City Survey Office Dholka).",
  },
  {
    q: "Are these plots subject to DSIRDA Town Planning (TP) land deductions?",
    a: "No. While Navagam Aero Vista sits immediately adjacent to DSIRDA Draft TPS-01 (TP-1A / TP-1B) boundaries, Survey Nos. 32 and 38 are independent Collector-approved NA City Survey parcels outside TP land-pooling deduction zones.",
  },
  {
    q: "How are Carpet Area (61.46%) and Super Built-Up Area (38.54% loading) calculated?",
    a: "Per the Area Table dated 03-08-2026, 61.46% of Super Built-Up Area is Net Carpet Area and 38.54% covers the 18m main approach road, 12m internal spine roads, 9m secondary internal roads, and 5 common amenity plots (Plots 136–140).",
  },
  {
    q: "What is the status of Town Planning layout scrutiny and local NOCs?",
    a: "Final NA conversion and DILR Total Station measurement are complete. According to the Architect Liaison Letter from Nishit Bhalara Architects (with Licensed Engineer Azhar Bagadiya, License 001ERH0507270118), layout scrutiny and local department NOCs remain in process. The ~90 working-day estimate is indicative, not a guarantee; final layout sanction is pending.",
  },
  {
    q: "What independent title verification was completed in 2026?",
    a: "Adv. Rahul A. Thakkar (Bar Reg. G/1783/2023, Ahmedabad) conducted a 13-year Sub-Registrar Encumbrance Search (2014–2026) at SRO Dholera, published public notices in Sandesh daily newspaper on 06.06.2026 (zero objections received), and issued Title Clearance Certificates for NA32 and NA38 on 19/06/2026.",
  },
  {
    q: "How should Survey/Block Nos. 69 and 70 references be interpreted?",
    a: "Some source material references Survey/Block Nos. 69 and 70 in addition to the current parcel records for NA32 and NA38. Treat those references as separate until their relationship is confirmed from certified revenue records, property cards, and an approved boundary plan. Verify the exact parcel and approvals before purchase.",
  },
];

export default function NavagamProjectClient({ marketGuides = [], lang = "en" }) {
  const [tierFilter, setTierFilter] = useState("all");
  const [calcSize, setCalcSize] = useState(250);
  const [calcRate, setCalcRate] = useState(9500);
  const [plotSearch, setPlotSearch] = useState("");
  const [showInquiryModal, setShowInquiryModal] = useState(false);

  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    interest: "Residential Plot (Sr. 38 NA38)",
    timeline: "Within 1 Month",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });

  const filteredPlots = useMemo(
    () => (tierFilter === "all" ? PLOT_TIERS : PLOT_TIERS.filter((p) => p.tier === tierFilter)),
    [tierFilter]
  );
  const filteredSchedule = useMemo(() => {
    const query = plotSearch.trim();
    return PLOT_SCHEDULE.filter((row) => !query || String(row.plot).includes(query));
  }, [plotSearch]);
  const scheduleSuperBuiltUpSum = useMemo(
    () => PLOT_SCHEDULE.reduce((sum, row) => sum + Math.round(row.superBuiltUpSqM * 100), 0) / 100,
    []
  );

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = formState.phone.replace(/\D/g, "").slice(-10);
    if (!formState.name.trim() || cleanPhone.length !== 10) {
      setSubmitStatus({ type: "error", message: "Please enter your name and a valid 10-digit mobile number." });
      return;
    }

    setSubmitting(true);
    setSubmitStatus({ type: "", message: "" });

    try {
      await apiClient.post("/leads/onboard", {
        name: formState.name.trim(),
        phone: cleanPhone,
        email: formState.email.trim() || undefined,
        source: "navagam_project_page",
        notes: `City: ${formState.city || "N/A"} | Interest: ${formState.interest} | Timeline: ${formState.timeline}${formState.note ? ` | Note: ${formState.note}` : ""}`,
      });
      setSubmitStatus({
        type: "success",
        message: "Thank you. Your inquiry for Navagam Aero Vista has been recorded; our advisory team will contact you shortly.",
      });
    } catch {
      setSubmitStatus({
        type: "error",
        message: "We couldn't submit your request. Please try again or contact us on WhatsApp.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-slate-900 overflow-x-hidden pb-28 sm:pb-12">
      {/* 1. First Screen: Project identity, proposed layout and primary actions */}
      <section className="bg-[#0B192C] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-100">
                GAIM Infra Pvt. Ltd. / GAIM Park Infra
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200">
                Collector NA Orders: NA32 &amp; NA38
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-100">
                Final layout sanction pending
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
              Navagam Aero Vista
              <span className="block text-lg sm:text-2xl font-bold text-[#FF7A00] mt-2">
                Collector NA Plots in Village Navagam, Dholera SIR
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              Contiguous <strong>50,478.00 sq. m. (~60,371 sq. yds / ~12.47 acres)</strong> verified revenue land across City Survey <code>NA32</code> (Multipurpose) &amp; <code>NA38</code> (Residential) on Sheet <code>NA99</code>, located outside DSIRDA TP deduction zones and 5 minutes from Dholera International Airport.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/projects/navagam-aero-vista"
                className="min-h-[44px] flex-1 sm:flex-none px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 !text-white border border-sky-400/40 font-bold text-sm transition-colors text-center inline-flex items-center justify-center gap-2 shadow-lg"
              >
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                3D Showcase &amp; Plot Map
              </Link>
              <button
                type="button"
                onClick={() => {
                  setFormState((prev) => ({ ...prev, interest: "Current price list" }));
                  setShowInquiryModal(true);
                }}
                className="min-h-[44px] flex-1 sm:flex-none px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-orange-500 text-white font-bold text-sm transition-colors text-center"
              >
                Request price list
              </button>
              <a
                href={`${ADVISORY_WHATSAPP_URL}?text=${encodeURIComponent("Hi, please share the current Navagam Aero Vista price list and availability for NA32 / NA38.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex-1 sm:flex-none px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-sm transition-colors text-center"
              >
                WhatsApp us
              </a>
              <a
                href={ADVISORY_CALL_URL}
                className="min-h-[44px] flex-1 sm:flex-none px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors text-center"
              >
                Call {siteConfig.contact.phoneDisplay}
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-extrabold text-base text-white">50,478 m²</div>
                <div className="text-slate-300 mt-0.5">Exact Revenue Area</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-extrabold text-base text-white">18m / 12m / 9m</div>
                <div className="text-slate-300 mt-0.5">Planned Road Grid</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-extrabold text-base text-white">{SOURCE_RECORD_COUNT} Source Records</div>
                <div className="text-slate-300 mt-0.5">Summarized below</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="rounded-2xl bg-white border border-white/15 overflow-hidden shadow-2xl">
              <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                <Image
                  src="/images/navagam/proposed-plot-layout.png"
                  alt="Illustrative proposed plot layout and amenity plan for Navagam Aero Vista"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                  className="object-contain"
                />
              </div>
              <figcaption className="px-4 py-3 text-xs text-slate-700 border-t border-slate-200">
                Proposed layout illustration only. Final layout sanction and applicable local NOCs are pending.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <nav aria-label="Navagam project sections" className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 overflow-x-auto py-3 text-sm font-semibold whitespace-nowrap">
          {[
            ["Overview", "#overview"],
            ["Location", "#location"],
            ["Plots & schedule", "#plots"],
            ["Layout", "#layout"],
            ["Legal details", "#legal"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="min-h-[40px] inline-flex items-center rounded-full border border-slate-200 px-4 text-slate-700 hover:border-[#EA580C] hover:text-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] dark:border-slate-700 dark:text-slate-200"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      {/* 2. Project Overview, Area-Basis Clarification & Verified Revenue Facts */}
      <section id="overview" className="py-12 sm:py-16 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Project Overview &amp; Verified Facts
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Revenue Record Verification &amp; Area-Basis Reconciliation
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mt-3 leading-relaxed">
              <strong>Area-Basis Note:</strong> Certified Gujarat Revenue &amp; City Survey records for Survey No. 32 (<code>28,924.00 sq. m.</code>) and Survey No. 38 (<code>21,554.00 sq. m.</code>) total exactly <strong>50,478.00 sq. m. (~60,371 sq. yds / ~12.47 acres)</strong>. The marketing brochure (<em>Mangalam Aero Vista — Navagam</em>) cites a rounded gross layout reference of <strong>~51,003 sq. m. (~61,000 sq. yds)</strong>. These are distinct source figures; the parcel-area basis and proposed plot schedule are not presented as interchangeable.
            </p>
          </div>


        </div>
      </section>

      {/* 3. Location & Connectivity */}
      <section id="location" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Location &amp; Connectivity</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
              Village Navagam, Taluka Dholera (PIN: 382465)
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Positioned immediately outside DSIRDA Draft TPS-01 (TP-1A / TP-1B) boundaries—avoiding statutory TP land-pooling deductions—while abutting Survey No. 10 Govt. Road on the West.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              ["5 Mins", "Dholera International Airport", "Along the Navagam–Gogla aviation corridor (Source: Project Brochure)."],
              ["Adjacent", "Dholera Aero City & Draft TPS-01", "Borders Ambli, Kadipur, Bhadiyad & Gogla TP-1A/1B belt (Source: Adjoining Map)."],
              ["10 Mins", "First Diamond Circle & Expressway", "Direct access to Ahmedabad–Dholera Expressway corridor."],
              ["15 Mins", "Tata Semiconductor Fab & ReNew Power", "Near flagship semiconductor and green energy manufacturing hubs."],
            ].map(([time, title, desc]) => (
              <div key={title} className="p-5 rounded-2xl bg-white border border-slate-200">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] mb-2">
                  <MapPin className="w-3.5 h-3.5" /> {time}
                </div>
                <h3 className="font-bold text-base text-slate-900">{title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. Plot Types & Estimator */}
      <section id="plots" className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Area Table Dated 03-08-2026 • 135+ Plots + 5 Amenity Plots
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Plot Types &amp; Carpet-to-Super Built-Up Estimator
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
              Official allocation: <strong>61.46% Net Carpet Area</strong> and <strong>38.54% loading</strong> for 18m main approach, 12m internal spine, and 9m secondary internal roads.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {[
              ["all", "All Tiers"],
              ["compact", "Compact Villa (250)"],
              ["mid", "Corner / Mid-Size (282)"],
              ["boulevard", "Premium Boulevard (600)"],
              ["estate", "Large Estate (640–735)"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTierFilter(key)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  tierFilter === key
                    ? "bg-[#0B192C] text-white border-[#0B192C]"
                      : "bg-white text-slate-700 border-slate-300 hover:border-[#0B192C] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:border-slate-500"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {filteredPlots.map((p) => (
              <div key={p.tier} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between dark:bg-slate-900 dark:border-slate-700">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-900 text-[11px] font-bold mb-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
                    {p.badge}
                  </span>
                  <h3 className="font-bold text-lg text-[#0B192C] dark:text-slate-100">{p.name}</h3>
                  <dl className="text-xs text-slate-700 mt-3 space-y-1.5 dark:text-slate-300">
                    <div><strong>Meters:</strong> <code>{p.dimsM}</code></div>
                    <div><strong>Feet:</strong> <code>{p.dimsF}</code></div>
                    <div><strong>Carpet (61.46%):</strong> {p.carpet}</div>
                    <div><strong>Super Built-Up:</strong> {p.sbu}</div>
                  </dl>
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setFormState((prev) => ({ ...prev, interest: `${p.name} (${p.sbu})` }));
                      setShowInquiryModal(true);
                    }}
                    className="min-h-[44px] w-full px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-600 text-white text-xs font-bold transition-colors"
                  >
                    Inquire
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Estimator */}
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6 items-center dark:bg-slate-900 dark:border-slate-700">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                Indicative Calculator (User-Entered Rate)
              </span>
              <h3 className="text-xl font-black text-[#0B192C] mt-1 dark:text-slate-100">Plot Size &amp; Outlay Estimator</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed dark:text-slate-300">
                Uses the official 03-08-2026 Area Table ratio (61.46% Net Carpet / 38.54% loading). Enter any indicative rate per sq. yd to estimate outlay; contact the advisory desk for current plot availability and pricing.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="calcSize" className="block text-xs font-bold text-[#0B192C] mb-1 dark:text-slate-100">
                  Plot Size (Super Built-Up)
                </label>
                <select
                  id="calcSize"
                  value={calcSize}
                  onChange={(e) => setCalcSize(Number(e.target.value))}
                  className="min-h-[44px] w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value={250}>250 sq. yds (Compact Villa)</option>
                  <option value={282}>282 sq. yds (Corner / Mid-Size)</option>
                  <option value={600}>600 sq. yds (Premium Boulevard)</option>
                  <option value={640}>640 sq. yds (Large Estate Min)</option>
                  <option value={735}>735 sq. yds (Large Estate Max)</option>
                </select>
              </div>
              <div>
                <label htmlFor="calcRate" className="block text-xs font-bold text-[#0B192C] mb-1 dark:text-slate-100">
                  Indicative Rate (₹ / sq. yd)
                </label>
                <input
                  id="calcRate"
                  type="number"
                  min={1000}
                  step={250}
                  value={calcRate}
                  onChange={(e) => setCalcRate(Number(e.target.value) || 0)}
                  className="min-h-[44px] w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div className="sm:col-span-2 p-3.5 rounded-xl bg-white border border-slate-200 flex flex-wrap justify-between gap-2 text-xs sm:text-sm font-bold dark:bg-slate-800 dark:border-slate-700">
                <span className="text-slate-700 dark:text-slate-300">
                  Net Carpet (61.46%): <strong className="text-emerald-700">{(calcSize * 0.6146).toFixed(2)} sq. yds</strong>
                </span>
                <span className="text-slate-700 dark:text-slate-300">
                  Estimated Outlay: <strong className="text-[#EA580C]">₹{(calcSize * calcRate).toLocaleString("en-IN")}</strong>
                </span>
              </div>
            </div>
          </div>

          <details className="group mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-[#0B192C] dark:text-slate-100">
              <span>View full plot-wise area schedule (Plots 1–140)</span>
              <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180 dark:text-slate-300" />
            </summary>
            <div className="border-t border-slate-200 p-4 sm:p-5 dark:border-slate-700">
              <p className="max-w-4xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Source: Area Table dated 03-08-2026. Dimensions and areas are reproduced by plot number; rows 136–140 are common/amenity plots, not an availability statement.
              </p>
              <aside className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
                The source table footer reports {PLOT_SCHEDULE_PRINTED_TOTALS.superBuiltUpSqM.toLocaleString("en-IN")} sq. m. super built-up, while its 140 listed rows sum to {scheduleSuperBuiltUpSum.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} sq. m. Certified revenue records separately total 50,478.00 sq. m. These figures do not reconcile exactly; verify the latest signed schedule and certified records before relying on an aggregate.
              </aside>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full sm:max-w-xs">
                  <label htmlFor="plotScheduleSearch" className="mb-1 block text-xs font-bold text-[#0B192C] dark:text-slate-100">
                    Find a plot number
                  </label>
                  <input
                    id="plotScheduleSearch"
                    type="search"
                    inputMode="numeric"
                    value={plotSearch}
                    onChange={(event) => setPlotSearch(event.target.value.replace(/\D/g, ""))}
                    placeholder="For example, 52"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <p aria-live="polite" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Showing {filteredSchedule.length} of {PLOT_SCHEDULE.length} rows
                </p>
              </div>

              <div className="mt-4 max-h-[65vh] overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full min-w-[850px] border-collapse text-left text-xs text-slate-700 dark:text-slate-200 sm:text-sm">
                  <caption className="sr-only">Plot-wise area schedule from the 03-08-2026 area table</caption>
                  <thead className="sticky top-0 bg-[#0B192C] text-white">
                    <tr>
                      <th scope="col" className="px-3 py-3">Plot</th>
                      <th scope="col" className="px-3 py-3">Classification</th>
                      <th scope="col" className="px-3 py-3 text-right">Dimensions (m / ft)</th>
                      <th scope="col" className="px-3 py-3 text-right">Carpet (sq. m.)</th>
                      <th scope="col" className="px-3 py-3 text-right">SU.B.A. (sq. m.)</th>
                      <th scope="col" className="px-3 py-3 text-right">Carpet (sq. yd.)</th>
                      <th scope="col" className="px-3 py-3 text-right">SU.B.A. (sq. yd.)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSchedule.map((row) => {
                      const isAmenityPlot = row.plot >= 136;
                      return (
                        <tr key={row.plot} className="border-t border-slate-200 odd:bg-white even:bg-slate-50 dark:border-slate-700 dark:odd:bg-slate-900 dark:even:bg-slate-800">
                          <th scope="row" className="px-3 py-2 font-bold text-[#0B192C] dark:text-slate-100">{row.plot}</th>
                          <td className="px-3 py-2">{isAmenityPlot ? "Common / amenity" : "Numbered plot"}</td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {row.frontM.toFixed(2)} × {row.depthM.toFixed(2)} m
                            <span className="block text-[11px] text-slate-500 dark:text-slate-400">{row.frontFt.toFixed(2)} × {row.depthFt.toFixed(2)} ft</span>
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">{row.carpetSqM.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{row.superBuiltUpSqM.toLocaleString("en-IN")}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{row.carpetSqYd.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{row.superBuiltUpSqYd.toLocaleString("en-IN")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredSchedule.length === 0 && (
                  <p className="p-5 text-sm text-slate-600 dark:text-slate-300">No plot number matches that search.</p>
                )}
              </div>
            </div>
          </details>
        </div>
      </section>

      <section id="visual-highlights" className="py-10 sm:py-12 bg-slate-50 dark:bg-[#0B192C] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Project Visual Highlights
              </span>
              <h2 id="layout" className="scroll-mt-24 text-2xl sm:text-3xl font-black text-[#0B192C] dark:text-white mt-1">
                Explore the Proposed Layout &amp; Regional Context
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                These planning visuals help explain the project. They are not parcel-boundary evidence or confirmation that proposed infrastructure is complete.
              </p>
            </div>
            <a
              href="#overview"
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-500 text-white text-sm font-bold transition-colors"
            >
              View Verified Land Facts
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROJECT_VISUALS.map((visual) => (
              <article key={visual.title} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 sm:p-4">
                <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <Image
                    src={visual.image}
                    alt={visual.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain"
                  />
                </div>
                <h3 className="text-base font-bold text-[#0B192C] dark:text-white mt-3">{visual.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{visual.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Amenities */}
      <section id="amenities" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Plots 136–140 • Common Plots &amp; Green Zones
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1 dark:text-white">
              10 Planned Amenities &amp; Phase-2 Expansion
            </h2>
            <p className="text-sm text-slate-600 mt-2 dark:text-slate-300">
              Includes four landscaped garden pockets measuring <code>1,347.49</code>, <code>934.83</code>, <code>963.53</code>, and <code>2,155.86 sq. m.</code> (5,401.71 sq. m. total) plus a reserved Phase-2 Future Development Zone adjoining Survey Nos. 69 &amp; 70.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
            {[
              "01. Community Temple",
              "02. Badminton Court",
              "03. Pickleball Court",
              "04. Yoga Garden",
              "05. 4 Landscaped Gardens",
              "06. Children's Play Area",
              "07. Open Gymnasium",
              "08. Senior Citizen Park",
              "09. Gazebo Seating Zone",
              "10. Phase-2 Zone (Sr. 69 & 70)",
            ].map((item) => (
              <div key={item} className="p-4 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100">
                {item}
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 6. Legal status and summarized source records */}
      <section id="legal" className="py-12 sm:py-16 bg-white border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Project Facts at a Glance
            </span>
            <h2 id="documents" className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {SOURCE_RECORD_COUNT} source records, summarized for clarity
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              The original records are summarized here as project information rather than displayed as document previews. Request copies and confirm current legal and approval status before making a decision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SOURCE_RECORD_GROUPS.map((group) => (
              <article key={group.category} className="rounded-2xl bg-slate-50 border border-slate-200 p-5 dark:bg-slate-900 dark:border-slate-700">
                <div className="text-3xl font-black text-[#0B192C] dark:text-white">{group.count}</div>
                <h3 className="font-bold text-base text-[#0B192C] mt-2 dark:text-white">{group.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed dark:text-slate-300">{group.detail}</p>
              </article>
            ))}
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <aside className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
              <h3 className="font-bold">Approval status</h3>
              <p className="mt-1 leading-relaxed">
                Final NA conversion and DILR measurement are complete. Layout scrutiny and local NOCs remain in process; the architect liaison letter estimates about 90 working days. This is indicative, not a guaranteed timeline. Final layout sanction is pending.
              </p>
            </aside>
            <aside className="rounded-2xl border border-orange-200 bg-orange-50 p-5 text-sm text-orange-950 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-100">
              <h3 className="font-bold">Survey-reference cross-check</h3>
              <p className="mt-1 leading-relaxed">
                The source pack includes references to Survey/Block Nos. 69 and 70 alongside the current parcel references NA32 and NA38. Do not assume these identify the same land. Confirm each parcel against certified property cards, NA orders, and an approved boundary plan before purchase.
              </p>
            </aside>
          </div>

          <details className="group scroll-mt-24 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-[#0B192C] dark:text-slate-100">
              <span>Legal &amp; registry details: UPINs, orders, title, deeds and boundaries</span>
              <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180 dark:text-slate-300" />
            </summary>
            <div className="overflow-x-auto rounded-b-2xl border-t border-slate-200 dark:border-slate-700">
            <table className="w-full text-left border-collapse min-w-[680px] text-sm text-slate-700 dark:text-slate-200">
              <thead>
                <tr className="bg-slate-100 text-[#0B192C] border-b border-slate-200 text-xs uppercase tracking-wider dark:bg-slate-800 dark:text-white dark:border-slate-700">
                  <th className="p-4 font-bold">Verified Parameter</th>
                  <th className="p-4 font-bold">Survey No. 32 (City Survey NA32)</th>
                  <th className="p-4 font-bold">Survey No. 38 (City Survey NA38)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50 dark:bg-slate-800 dark:text-slate-100">Old Survey &amp; UPIN</td>
                  <td className="p-4">Old Sr. <code>30</code> • UPIN <code>10713043000320000</code> • Sheet <code>NA99</code></td>
                  <td className="p-4">Old Sr. <code>31/2</code> • UPIN <code>10713043000380000</code> • Card <code>13477</code> • UPIN <code>GJ548568224585</code></td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50 dark:bg-slate-800 dark:text-slate-100">Certified Revenue Area</td>
                  <td className="p-4"><strong>28,924.00 sq. m.</strong> (~34,593 sq. yds / ~7.15 acres)</td>
                  <td className="p-4"><strong>21,554.00 sq. m.</strong> (~25,778 sq. yds / ~5.33 acres)</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50 dark:bg-slate-800 dark:text-slate-100">Collector NA Order (Sec. 65)</td>
                  <td className="p-4">Multipurpose Use (બહુહેતુક ઉપયોગ) • Order <code>5964/07/13/043/2025</code> (<code>06/10/2025</code>)</td>
                  <td className="p-4">Residential Use (રહેણાંક) • Order <code>2437/07/13/043/2025</code> (<code>01/05/2025</code>, App <code>60713202502777</code>)</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50 dark:bg-slate-800 dark:text-slate-100">Mutations, Tenure &amp; Cess</td>
                  <td className="p-4">7/12 Entries <code>2491</code> &amp; <code>2492</code> (<code>18/10/2025</code>); City Survey Entry <code>425</code> (<code>12/05/2026</code>); Special Cess ₹0.65/m² (₹18,801/yr) + Edu. Cess ₹0.49/m² (₹14,173/yr).</td>
                  <td className="p-4">Challan ₹77,792.00 (<code>30/04/2025</code>); Entries <code>2359</code> &amp; <code>2360</code> (<code>22/05/2025</code>); Old Tenure Order <code>TNC/Dhandhuka/Ju.Sha/SR-111/2008</code> (<code>17/06/2008</code>, Entry <code>461</code>); Promulgation <code>476</code>; Mandali <code>453</code> cleared via <code>256</code>.</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50 dark:bg-slate-800 dark:text-slate-100">Registered Owners &amp; Deed</td>
                  <td className="p-4"><strong>Ajaysinh Damarji Rajput</strong> &amp; <strong>Kiransinh Karshanji Rajput</strong> • Sale Deed <code>1994/2026</code> (<code>17/03/2026</code>, ₹1,96,68,500/-), City Survey Entry <code>426</code> (<code>12/05/2026</code>).</td>
                  <td className="p-4"><strong>Harishbhai Prahladbhai Patel</strong> • Sale Deed <code>4918/2025</code> (<code>05/08/2025</code> from Kalubhai Banabhai Gohel), City Survey Entry <code>282</code> (<code>08/10/2025</code>).</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50 dark:bg-slate-800 dark:text-slate-100">Combined Boundaries</td>
                  <td colSpan={2} className="p-4">
                    <strong>North:</strong> Sr. 39 &nbsp;|&nbsp; <strong>South:</strong> Sr. 31 &amp; 30 &nbsp;|&nbsp; <strong>East:</strong> Sr. 37 &amp; 33 &nbsp;|&nbsp; <strong>West:</strong> Sr. 10 (Government Road / Sarkari Kharaba)
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50 dark:bg-slate-800 dark:text-slate-100">Advocate &amp; Technical Credits</td>
                  <td colSpan={2} className="p-4">
                    <strong>Title Counsel:</strong> Adv. Rahul A. Thakkar (Bar Reg. <code>G/1783/2023</code>, Certificates <code>19/06/2026</code>, 13-yr SRO ECs <code>2014–2026</code>, <em>Sandesh</em> Notice <code>06.06.2026</code>) &nbsp;•&nbsp;
                    <strong>Architect &amp; Engineer:</strong> Nishit Bhalara Architects &amp; Azhar Bagadiya (<code>001ERH0507270118</code>, ~90 working days NOCs).
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </details>

          <button
            type="button"
            onClick={() => setShowInquiryModal(true)}
            className="min-h-[44px] mt-6 px-5 py-3 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-bold transition-colors"
          >
            Request records or a guided site visit
          </button>
        </div>
      </section>

      {/* 7. FAQs */}
      <section id="faq" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Investor FAQs</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <details
                key={item.q}
                open={idx === 0}
                className="group rounded-2xl bg-white border border-slate-200 p-5"
              >
                <summary className="cursor-pointer font-bold text-sm sm:text-base text-slate-900 list-none flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-300 shrink-0 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Final Contact / Site-Visit CTA */}
      <section id="contact-cta" className="py-12 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 sm:p-8">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Site Visit &amp; Dossier Request
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
                Book a Navagam Site Visit or Request Legal Copies
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                Inspect City Survey Property Cards (<code>NA32</code> &amp; <code>NA38</code>), SRO Dholera Sale Deeds, and DILR boundary pegs in person.
              </p>
            </div>

            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="leadName" className="block text-xs font-bold text-[#0B192C] mb-1">Full Name *</label>
                  <input
                    id="leadName"
                    required
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Your full name"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadPhone" className="block text-xs font-bold text-[#0B192C] mb-1">Mobile Number *</label>
                  <input
                    id="leadPhone"
                    required
                    type="tel"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadEmail" className="block text-xs font-bold text-[#0B192C] mb-1">Email Address</label>
                  <input
                    id="leadEmail"
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="you@example.com"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadCity" className="block text-xs font-bold text-[#0B192C] mb-1">City</label>
                  <input
                    id="leadCity"
                    type="text"
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    placeholder="e.g. Ahmedabad, Surat"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadInterest" className="block text-xs font-bold text-[#0B192C] mb-1">Plot Interest</label>
                  <select
                    id="leadInterest"
                    value={formState.interest}
                    onChange={(e) => setFormState({ ...formState, interest: e.target.value })}
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  >
                    <option>Residential Plot (Sr. 38 NA38)</option>
                    <option>Multipurpose Plot (Sr. 32 NA32)</option>
                    <option>Compact Villa Plot (209 sq. m. (250 sq. yds))</option>
                    <option>Corner / Mid-Size Plot (236 sq. m. (282 sq. yds))</option>
                    <option>Premium Boulevard Plot (502 sq. m. (600 sq. yds))</option>
                    <option>Large Estate Plot (536–615 sq. m. (640–735 sq. yds))</option>
                    <option>Guided Site Visit</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="leadTimeline" className="block text-xs font-bold text-[#0B192C] mb-1">Buying Timeline</label>
                  <select
                    id="leadTimeline"
                    value={formState.timeline}
                    onChange={(e) => setFormState({ ...formState, timeline: e.target.value })}
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  >
                    <option>Within 1 Month</option>
                    <option>Within 3 Months</option>
                    <option>More than 6 Months</option>
                  </select>
                </div>
              </div>

              {submitStatus.message && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    submitStatus.type === "error"
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  {submitStatus.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{submitStatus.message}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] flex-1 px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-orange-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Site Visit / Dossier Request
                </button>
                <a
                  href={`${ADVISORY_WHATSAPP_URL}?text=${encodeURIComponent(
                    `Hello, I am inquiring about Navagam Aero Vista (Sr. 32 & 38) — Interest: ${formState.interest}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Advisory
                </a>
              </div>
            </form>
          </div>
        </div>
      </section>

      <LatestMarketGuides
        guides={marketGuides}
        currentPage="projects"
        tone="light"
        lang={lang}
      />

      {/* Compact Inquiry Modal (opened from Hero CTA / Plot Cards) */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl relative">
            <button
              type="button"
              aria-label="Close inquiry modal"
              onClick={() => setShowInquiryModal(false)}
              className="min-h-[44px] min-w-[44px] absolute top-3 right-3 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-slate-900 pr-10">Request Brochure &amp; Site Visit</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 mb-4">
              Selected interest: <strong>{formState.interest}</strong>
            </p>
            <form onSubmit={handleLeadSubmit} className="space-y-3">
              <input
                required
                type="text"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="Full Name *"
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              />
              <input
                required
                type="tel"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                placeholder="10-Digit Mobile Number *"
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              />
              <input
                type="email"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                placeholder="Email (optional)"
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              />
              {submitStatus.message && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    submitStatus.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {submitStatus.message}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] w-full py-3 rounded-xl bg-[#EA580C] hover:bg-orange-600 text-white font-bold text-sm"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
