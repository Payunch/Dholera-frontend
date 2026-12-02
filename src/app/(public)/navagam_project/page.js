"use client";

import React, { useState } from "react";
import {
  ShieldCheck, MapPin, Phone, FileText, Download, Eye, X,
  CheckCircle2, Compass, Ruler, Calculator, ChevronDown, ArrowRight
} from "lucide-react";

const PDF_DOCS = [
  { cat: "na", title: "Collector NA Order — Survey No. 32 (Multipurpose Use)", ref: "Order 5964/07/13/043/2025", date: "06/10/2025", auth: "District Collector, Ahmedabad", summary: "Section 65 Multipurpose NA approval for 28,924.00 sq. m. at Village Navagam.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206837/dholera/pdfs/NA_32_English_MULTIPURPOSE_USE_tigo2p.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206837/dholera/pdfs/NA_32_English_MULTIPURPOSE_USE_tigo2p.jpg" },
  { cat: "na", title: "Collector NA Order — Survey No. 38 (Residential Use)", ref: "Order 2437/07/13/043/2025", date: "01/05/2025", auth: "District Collector, Ahmedabad", summary: "Section 65 Residential NA approval (App 60713202502777) for 21,554.00 sq. m.; ₹77,792 challan paid.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206836/dholera/pdfs/NA_38_English_RESIDENTIAL_USE_rjsapa.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206836/dholera/pdfs/NA_38_English_RESIDENTIAL_USE_rjsapa.jpg" },
  { cat: "na", title: "Final Collector NA Order (Original Vernacular)", ref: "Final_Order.pdf", date: "2025", auth: "Collector Office, Ahmedabad", summary: "Official Gujarati Collector NA order record for Navagam Aero Vista.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206879/dholera/pdfs/Final_Order_bv0p6k.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206879/dholera/pdfs/Final_Order_bv0p6k.jpg" },
  { cat: "na", title: "Final Collector NA Order — Set 4", ref: "Final_Order-4.pdf", date: "2025", auth: "Collector Office, Ahmedabad", summary: "Authenticated Collector NA order copy & conditions schedule for Sr. 32 & 38.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206880/dholera/pdfs/Final_Order-4_fxwjho.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206880/dholera/pdfs/Final_Order-4_fxwjho.jpg" },
  { cat: "na", title: "Final Collector NA Order — Set 4 (Archive Copy)", ref: "Final_Order-4 (1).pdf", date: "2025", auth: "Collector Office, Ahmedabad", summary: "Archival copy of Final Order-4 included in the 17-PDF due diligence bundle.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206880/dholera/pdfs/Final_Order-4_fxwjho.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206880/dholera/pdfs/Final_Order-4_fxwjho.jpg" },
  { cat: "na", title: "Village Form 7/12 — Survey No. 32 (Closed)", ref: "UPIN 10713043000320000", date: "18/10/2025", auth: "e-Dhara / Taluka Dholera", summary: "Shows Entries 2491 & 2492 closing rural agricultural status upon NA migration.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206883/dholera/pdfs/7.12_of_32_survey_no_td0u28.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206883/dholera/pdfs/7.12_of_32_survey_no_td0u28.jpg" },
  { cat: "na", title: "Village Form 7/12 — Survey No. 38 (Closed)", ref: "UPIN 10713043000380000", date: "22/05/2025", auth: "e-Dhara / Taluka Dholera", summary: "Shows Entries 2359 & 2360 and Old Tenure conversion Entry 461.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206882/dholera/pdfs/7.12_of_38_survey_no_ktqypd.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206882/dholera/pdfs/7.12_of_38_survey_no_ktqypd.jpg" },
  { cat: "survey", title: "City Survey Property Card — NA38 (Original)", ref: "Card 13477 • Sheet NA99", date: "08/10/2025", auth: "City Survey Office, Dholka", summary: "Property Card for NA38 (21,554 sq. m.) recording Entry 282 in favour of Harishbhai P. Patel.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206818/dholera/pdfs/NAVAGAM-38_zcjhv9.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206818/dholera/pdfs/NAVAGAM-38_zcjhv9.jpg" },
  { cat: "survey", title: "City Survey Property Card — NA38 (English)", ref: "UPIN GJ548568224585", date: "2025–2026", auth: "Certified Translation", summary: "Complete English translation of City Survey Property Card NA38 (13477).", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206819/dholera/pdfs/NAVAGAM-38_property_card-English_Translation_xkuvaj.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206819/dholera/pdfs/NAVAGAM-38_property_card-English_Translation_xkuvaj.jpg" },
  { cat: "survey", title: "DILR Total Station Mapni Sheet (Sr. 32 & 38)", ref: "Navagam 32 38 Mapni", date: "2025–2026", auth: "DILR Ahmedabad", summary: "Official DILR measurement sheet confirming contiguous 50,478 sq. m. boundaries.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.jpg" },
  { cat: "survey", title: "Navagam Adjoining & DSIRDA TPS-01 Map", ref: "navagam agjoining.pdf", date: "2025–2026", auth: "DILR / DSIRDA Reference", summary: "Adjoining Survey Nos. 30, 31, 33, 37, 39, 10 (Govt. Road) & Draft TPS-01 boundary.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206821/dholera/pdfs/navagam_agjoining_blds5n.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206821/dholera/pdfs/navagam_agjoining_blds5n.jpg" },
  { cat: "title", title: "Advocate Title Search & Clearance Report — NA32", ref: "Bar Reg. G/1783/2023", date: "19/06/2026", auth: "Adv. Rahul A. Thakkar", summary: "1953–2026 title audit, 13-yr SRO EC (2014–2026), Sandesh notice (06.06.2026) & Deed 1994/2026.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213267/dholera/pdfs/NA_32_Title_Search_report.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796213267/dholera/pdfs/NA_32_Title_Search_report.jpg" },
  { cat: "title", title: "Advocate Title Search & Clearance Report — NA38", ref: "Bar Reg. G/1783/2023", date: "19/06/2026", auth: "Adv. Rahul A. Thakkar", summary: "Old Tenure Entry 461, Mandali clearance Entry 256, Deed 4918/2025 & Sandesh notice.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213266/dholera/pdfs/NA_38_Title_Search_report.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796213266/dholera/pdfs/NA_38_Title_Search_report.jpg" },
  { cat: "layout", title: "Master Plot Area Table (Sr. No. 32 & 38)", ref: "03-08-2026 Area Table", date: "03/08/2026", auth: "GAIM Infra Pvt. Ltd.", summary: "135+ plots + 5 amenity plots (136–140), 61.46% Carpet & 38.54% Super Built-Up ratios.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.jpg" },
  { cat: "layout", title: "Architect Liaison Letter — Layout & 90-Day NOCs", ref: "MAP PASS LATTER ARCH", date: "2026", auth: "Nishit Bhalara Architects", summary: "Confirms layout submission and ~90 working days NOC processing timeline.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206859/dholera/pdfs/MAP_PASS_LATTER_ARCH_hfuqko.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206859/dholera/pdfs/MAP_PASS_LATTER_ARCH_hfuqko.jpg" },
  { cat: "layout", title: "Map Pass Liaison Letter (Engineer)", ref: "License 001ERH0507270118", date: "2026", auth: "Azhar Bagadiya", summary: "Technical map-pass liaison confirmation for NA32 & NA38 subdivision plan.", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206858/dholera/pdfs/map_pass_letter_h0j1sf.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206858/dholera/pdfs/map_pass_letter_h0j1sf.jpg" },
  { cat: "layout", title: "Mangalam Aero Vista — Official Brochure", ref: "GAIM Park Infra", date: "2026", auth: "GAIM Infra / GAIM Park Infra", summary: "Project brochure covering connectivity, 10 lifestyle amenities & Phase-2 (Sr. 69 & 70).", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf", thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.jpg" }
];

const VISUAL_GALLERY = [
  { label: "Brochure Cover", title: "Mangalam Aero Vista — Navagam", img: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_900/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.jpg", pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf" },
  { label: "Brochure Master Vision", title: "Connectivity & Airport Corridor", img: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_2,f_auto,q_auto,w_900/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.jpg", pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf" },
  { label: "Brochure Layout", title: "Plotting, Amenities & Phase-2", img: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_3,f_auto,q_auto,w_900/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.jpg", pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf" },
  { label: "DILR Sheet", title: "DILR Total Station Mapni (Sr. 32 & 38)", img: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_900/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.jpg", pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.pdf" },
  { label: "DSIRDA TPS-01", title: "Navagam Adjoining & Draft TP-1 Map", img: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_900/v1796206821/dholera/pdfs/navagam_agjoining_blds5n.jpg", pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206821/dholera/pdfs/navagam_agjoining_blds5n.pdf" },
  { label: "03-08-2026 Table", title: "Official Plot Area Table", img: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_900/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.jpg", pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.pdf" }
];

const PLOT_TIERS = [
  { tier: "compact", badge: "250 Sq. Yds Super Built-Up", name: "Compact Villa", dimsM: "7.79m × 16.50m", dimsF: "25'7\" × 54'1\"", carpet: "128.54 sq. m. (153.73 sq. yds)", sbu: "209 sq. m. (250 sq. yds)" },
  { tier: "mid", badge: "282 Sq. Yds Super Built-Up", name: "Corner / Mid-Size", dimsM: "9.04m × 16.50m", dimsF: "29'8\" × 54'1\"", carpet: "144.88 sq. m. (173.28 sq. yds)", sbu: "236 sq. m. (282 sq. yds)" },
  { tier: "boulevard", badge: "600 Sq. Yds Super Built-Up", name: "Premium Boulevard", dimsM: "13.70m × 22.50m", dimsF: "44'11\" × 73'10\"", carpet: "308.25 sq. m. (368.67 sq. yds)", sbu: "502 sq. m. (600 sq. yds)" },
  { tier: "estate", badge: "640–735 Sq. Yds Super Built-Up", name: "Large Estate", dimsM: "14.82m–16.68m × 22.50m", dimsF: "48'7\"–54'9\" × 73'10\"", carpet: "329.10–377.71 sq. m. (393.60–451.74 sq. yds)", sbu: "536–615 sq. m. (640–735 sq. yds)" }
];

export default function NavagamProjectPage() {
  const [tierFilter, setTierFilter] = useState("all");
  const [vaultFilter, setVaultFilter] = useState("all");
  const [calcSize, setCalcSize] = useState(250);
  const [calcRate, setCalcRate] = useState(9500);
  const [modalDoc, setModalDoc] = useState(null);

  const [heroForm, setHeroForm] = useState({ name: "", email: "", phone: "", interest: "Residential Plot (Sr. 38 NA38)", time: "Anytime" });
  const [bottomForm, setBottomForm] = useState({ name: "", email: "", phone: "", city: "", interest: "Compact Villa (250 sq. yds)", timeline: "Within 1 Month", msg: "" });

  const filteredPlots = tierFilter === "all" ? PLOT_TIERS : PLOT_TIERS.filter((p) => p.tier === tierFilter);
  const filteredDocs = vaultFilter === "all" ? PDF_DOCS : PDF_DOCS.filter((d) => d.cat === vaultFilter);

  const sendToWhatsApp = (payload) => {
    const text = encodeURIComponent(payload);
    window.open(`https://wa.me/918200448270?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* 1. Split Hero + UnLock Offer */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950 py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Mangalam Aero Vista — Navagam (GAIM Infra)
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Ready Collector NA • Title Clear
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                Sheet No. NA99 • PIN: 382465
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
              Navagam Aero Vista
              <span className="block text-lg sm:text-2xl font-bold text-[#EA580C] mt-2">
                Collector NA Residential &amp; Multipurpose Plots — 5 Mins from Dholera Airport
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Village Navagam, Taluka Dholera, District Ahmedabad. Contiguous <strong>50,478.00 sq. m. (~60,371 sq. yds / ~12.47 acres)</strong> exact revenue area (brochure gross ref: ~51,003 sq. m. / 61,000 sq. yds) across City Survey <code>NA32</code> &amp; <code>NA38</code>—outside DSIRDA TP deductions with <code>18m / 12m / 9m</code> roads.
            </p>

            <div className="flex flex-wrap gap-3">
              <a href="#plots" className="px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-colors">
                Check Plot Availability
              </a>
              <button
                type="button"
                onClick={() => setModalDoc({ title: "Mangalam Aero Vista — Official Brochure", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf" })}
                className="px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-bold text-xs uppercase tracking-wider hover:border-slate-900 transition-colors"
              >
                Download Brochure
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
              {[
                ["Work Transparency", "Exact 50,478 m² revenue records"],
                ["Clear Title & NA", "Sec. 65 NA32 & NA38 + 13-Yr ECs"],
                ["Technical Support", "Nishit Bhalara Architects"],
                ["Legal Support", "Adv. Rahul A. Thakkar (G/1783/2023)"],
                ["Investment Guardians", "Zero DSIRDA TP deductions"],
                ["West Govt. Road", "Abuts Survey No. 10 Road"]
              ].map(([t, s]) => (
                <div key={t} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">{t}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{s}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: UnLock Offer Card */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <h2 className="text-xl font-black uppercase tracking-tight">UnLock Offer</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
              Get the 03-08-2026 Plot Area Table, Current Availability &amp; Legal Dossier on WhatsApp.
            </p>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                sendToWhatsApp(`Hello GAIM Infra, I am ${heroForm.name} (${heroForm.phone}${heroForm.email ? `, ${heroForm.email}` : ""}). Interested in Navagam Aero Vista: ${heroForm.interest} | Best time: ${heroForm.time}.`);
              }}
            >
              <div>
                <label className="block text-xs font-bold mb-1">Name *</label>
                <input required type="text" value={heroForm.name} onChange={(e) => setHeroForm({ ...heroForm, name: e.target.value })} placeholder="Enter your full name" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email</label>
                <input type="email" value={heroForm.email} onChange={(e) => setHeroForm({ ...heroForm, email: e.target.value })} placeholder="you@example.com" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Phone *</label>
                <input required type="tel" value={heroForm.phone} onChange={(e) => setHeroForm({ ...heroForm, phone: e.target.value })} placeholder="+91 98XXX XXXXX" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Interested in</label>
                  <select value={heroForm.interest} onChange={(e) => setHeroForm({ ...heroForm, interest: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold">
                    <option>Residential Plot (Sr. 38 NA38)</option>
                    <option>Multipurpose Plot (Sr. 32 NA32)</option>
                    <option>Both (Sr. 32 &amp; 38)</option>
                    <option>Book Guided Site Visit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Best time to call</label>
                  <select value={heroForm.time} onChange={(e) => setHeroForm({ ...heroForm, time: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold">
                    <option>Anytime</option>
                    <option>Morning (10 AM – 1 PM)</option>
                    <option>Afternoon (1 PM – 5 PM)</option>
                    <option>Evening (5 PM – 8 PM)</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white font-black text-xs uppercase tracking-wider transition-colors">
                Unlock Offers →
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Visual PDF Screenshots Gallery + Key Stats */}
      <section className="py-12 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Visual Proof • Real PDF Screenshots</span>
              <h2 className="text-2xl sm:text-3xl font-black mt-1">Brochure, DILR Mapni &amp; Layout Previews</h2>
            </div>
            <div className="flex gap-4 text-center">
              <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-lg font-black text-[#EA580C]">135+</div>
                <div className="text-[11px] font-bold">Plots (+5 Amenity)</div>
              </div>
              <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-lg font-black text-[#EA580C]">250–735</div>
                <div className="text-[11px] font-bold">Sq. Yds Range</div>
              </div>
              <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-lg font-black text-[#EA580C]">61.46%</div>
                <div className="text-[11px] font-bold">Net Carpet Area</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VISUAL_GALLERY.map((item) => (
              <div key={item.title} className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:border-[#C59B27] transition-all">
                <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                  <img src={item.img} alt={item.title} loading="lazy" className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold uppercase">
                    {item.label}
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm">{item.title}</h3>
                  <button
                    type="button"
                    onClick={() => setModalDoc({ title: item.title, file: item.pdf })}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold shrink-0 hover:bg-[#EA580C] transition-colors"
                  >
                    Open PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Location Advantages & 10 Amenities */}
      <section className="py-12 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Strategic Connectivity</span>
            <h2 className="text-2xl sm:text-3xl font-black mt-1 mb-5">Location Advantages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ["5 Mins", "Dholera International Airport", "Immediate Navagam–Gogla aviation corridor access."],
                ["Adjacent", "Dholera Aero City & Draft TPS-01", "Borders TP-1A/1B (Ambli, Kadipur, Bhadiyad, Gogla) with zero TP deduction."],
                ["10 Mins", "First Diamond Circle & Expressway", "Quick access via West Survey No. 10 Govt. Road."],
                ["15 Mins", "Tata Semiconductor Fab & ReNew Power", "Close to India's flagship semiconductor & green energy hubs."]
              ].map(([t, h, d]) => (
                <div key={h} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold mb-2">{t}</span>
                  <h3 className="font-bold text-base">{h}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">{d}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Plots 136–140 • 5,401.71 Sq. Mt. Landscaped Greens</span>
            <h2 className="text-2xl sm:text-3xl font-black mt-1 mb-5">10 Lifestyle Amenities &amp; Phase-2 Zone</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                "01. Community Temple", "02. Badminton Court", "03. Pickleball Court",
                "04. Yoga Garden", "05. 4 Landscaped Gardens (1,347 / 935 / 964 / 2,156 m²)",
                "06. Children's Play Area", "07. Open Gymnasium", "08. Senior Citizen Park",
                "09. Gazebo Seating Zone", "10. Phase-2 Expansion (Sr. 69 & 70)"
              ].map((a) => (
                <div key={a} className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold">
                  {a}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Plot Tiers & Budget Calculator */}
      <section id="plots" className="py-12 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">03-08-2026 Area Table • 61.46% Carpet / 38.54% Loading</span>
          <h2 className="text-2xl sm:text-3xl font-black mt-1 mb-5">Plot Tier Configurations &amp; Budget Calculator</h2>

          <div className="flex flex-wrap gap-2 mb-6">
            {[["all", "All Tiers"], ["compact", "Compact Villa (250)"], ["mid", "Corner / Mid-Size (282)"], ["boulevard", "Premium Boulevard (600)"], ["estate", "Large Estate (640–735)"]].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTierFilter(k)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors ${tierFilter === k ? "bg-slate-900 text-white border-slate-900" : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"}`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {filteredPlots.map((p) => (
              <div key={p.tier} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold mb-2">{p.badge}</span>
                  <h3 className="font-bold text-lg">{p.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 space-y-1">
                    <span className="block"><strong>Meters:</strong> <code>{p.dimsM}</code></span>
                    <span className="block"><strong>Feet:</strong> <code>{p.dimsF}</code></span>
                    <span className="block"><strong>Carpet:</strong> {p.carpet}</span>
                    <span className="block"><strong>Super Built-Up:</strong> {p.sbu}</span>
                  </p>
                </div>
                <div className="flex gap-2 mt-4">
                  <a
                    href="#callback-bottom"
                    onClick={() => setBottomForm((prev) => ({ ...prev, interest: `${p.name} (${p.sbu})` }))}
                    className="flex-1 py-2 rounded-lg bg-[#EA580C] text-white text-center text-xs font-bold"
                  >
                    Request Call Back
                  </a>
                  <button
                    type="button"
                    onClick={() => setModalDoc({ title: "Master Plot Area Table (03-08-2026)", file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.pdf" })}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    Area PDF
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Calculator */}
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">61.46% Carpet / 38.54% Loading</span>
              <h3 className="text-xl font-black mt-1">Plot Size &amp; Budget Estimator</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Select a verified plot size from the 03-08-2026 Area Table and enter an indicative per-sq-yard rate.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Plot Size (Sq. Yds)</label>
                <select value={calcSize} onChange={(e) => setCalcSize(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                  <option value={250}>250 sq. yds (Compact Villa)</option>
                  <option value={282}>282 sq. yds (Corner / Mid-Size)</option>
                  <option value={600}>600 sq. yds (Premium Boulevard)</option>
                  <option value={640}>640 sq. yds (Large Estate Min)</option>
                  <option value={735}>735 sq. yds (Large Estate Max)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Rate (₹ / sq. yd)</label>
                <input type="number" step={250} value={calcRate} onChange={(e) => setCalcRate(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              </div>
              <div className="col-span-2 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between text-xs sm:text-sm font-bold">
                <span>Net Carpet (61.46%): <strong className="text-emerald-600">{(calcSize * 0.6146).toFixed(2)} sq. yds</strong></span>
                <span>Estimated Total: <strong className="text-[#EA580C]">₹{(calcSize * calcRate).toLocaleString("en-IN")}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 17-PDF Legal Vault (with real PDF screenshots) + Revenue Matrix */}
      <section className="py-12 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Primary Source Archive</span>
          <h2 className="text-2xl sm:text-3xl font-black mt-1 mb-5">17-PDF Legal &amp; EC Vault + Revenue Matrix</h2>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mb-8">
            <table className="w-full text-left border-collapse min-w-[680px] text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                  <th className="p-3.5 font-bold">Parameter</th>
                  <th className="p-3.5 font-bold">Survey No. 32 (NA32)</th>
                  <th className="p-3.5 font-bold">Survey No. 38 (NA38)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr><td className="p-3.5 font-bold">Old Sr. &amp; UPIN</td><td className="p-3.5">Old Sr. 30 • UPIN 10713043000320000 • Sheet NA99</td><td className="p-3.5">Old Sr. 31/2 • UPIN 10713043000380000 • Card 13477 • GJ548568224585</td></tr>
                <tr><td className="p-3.5 font-bold">Verified Area</td><td className="p-3.5"><strong>28,924.00 sq. m.</strong> (~34,593 sq. yds)</td><td className="p-3.5"><strong>21,554.00 sq. m.</strong> (~25,778 sq. yds)</td></tr>
                <tr><td className="p-3.5 font-bold">Collector NA Order</td><td className="p-3.5">Multipurpose • 5964/07/13/043/2025 (06/10/2025)</td><td className="p-3.5">Residential • 2437/07/13/043/2025 (01/05/2025, Challan ₹77,792)</td></tr>
                <tr><td className="p-3.5 font-bold">Current Owners &amp; Deed</td><td className="p-3.5">Ajaysinh D. Rajput &amp; Kiransinh K. Rajput • Deed 1994/2026 (17/03/2026, Entry 426)</td><td className="p-3.5">Harishbhai P. Patel • Deed 4918/2025 (05/08/2025, Entry 282)</td></tr>
                <tr><td className="p-3.5 font-bold">Boundaries &amp; Clearance</td><td colSpan={2} className="p-3.5">North: Sr. 39 | South: Sr. 31 &amp; 30 | East: Sr. 37 &amp; 33 | West: Sr. 10 Govt. Road • Adv. Rahul A. Thakkar (G/1783/2023) 19/06/2026, 13-Yr ECs (2014–2026), Sandesh 06.06.2026</td></tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            {[["all", "All 17 PDFs"], ["na", "1. NA Orders & 7/12"], ["survey", "2. City Survey & Mapni"], ["title", "3. Title Reports"], ["layout", "4. Layout & Brochure"]].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setVaultFilter(k)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${vaultFilter === k ? "bg-slate-900 text-white border-slate-900" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDocs.map((doc) => (
              <div key={doc.title} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between">
                <div>
                  <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-3">
                    <img src={doc.thumb} alt={doc.title} loading="lazy" className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="flex justify-between text-[11px] font-bold text-[#EA580C]">
                    <span>{doc.ref}</span><span>{doc.date}</span>
                  </div>
                  <h3 className="font-bold text-sm mt-1">{doc.title}</h3>
                  <div className="text-[11px] text-slate-500 mt-0.5">{doc.auth}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">{doc.summary}</p>
                </div>
                <div className="flex gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button type="button" onClick={() => setModalDoc(doc)} className="flex-1 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold">
                    Preview PDF
                  </button>
                  <a href={doc.file} target="_blank" rel="noopener noreferrer" download className="px-3 py-2 rounded-lg bg-[#C59B27] text-slate-950 text-xs font-bold">
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Bottom Get a Call Back Form */}
      <section id="callback-bottom" className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Direct Advisory Desk</span>
            <h2 className="text-2xl font-black mt-1">Get a Call Back &amp; Book Site Visit</h2>
            <p className="text-xs text-slate-500 mt-1 mb-5">Nishit Bhalara Architects &amp; Licensed Engineer Azhar Bagadiya (001ERH0507270118) • ~90 working days NOCs.</p>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                sendToWhatsApp(`Hello GAIM Infra, I am ${bottomForm.name} (${bottomForm.phone}, ${bottomForm.city}). Interested in Navagam Aero Vista: ${bottomForm.interest} | Timeline: ${bottomForm.timeline}${bottomForm.msg ? ` | Note: ${bottomForm.msg}` : ""}`);
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required type="text" value={bottomForm.name} onChange={(e) => setBottomForm({ ...bottomForm, name: e.target.value })} placeholder="Name *" className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <input type="email" value={bottomForm.email} onChange={(e) => setBottomForm({ ...bottomForm, email: e.target.value })} placeholder="Email Address" className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <input required type="tel" value={bottomForm.phone} onChange={(e) => setBottomForm({ ...bottomForm, phone: e.target.value })} placeholder="Phone Number *" className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <input required type="text" value={bottomForm.city} onChange={(e) => setBottomForm({ ...bottomForm, city: e.target.value })} placeholder="Your City *" className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <select value={bottomForm.interest} onChange={(e) => setBottomForm({ ...bottomForm, interest: e.target.value })} className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                  <option>Compact Villa (250 sq. yds)</option>
                  <option>Corner / Mid-Size (282 sq. yds)</option>
                  <option>Premium Boulevard (600 sq. yds)</option>
                  <option>Large Estate (640–735 sq. yds)</option>
                  <option>Guided Site Visit</option>
                </select>
                <select value={bottomForm.timeline} onChange={(e) => setBottomForm({ ...bottomForm, timeline: e.target.value })} className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                  <option>Within 1 Month</option>
                  <option>Within 3 Month</option>
                  <option>More then 6 Month</option>
                </select>
              </div>
              <textarea rows={2} value={bottomForm.msg} onChange={(e) => setBottomForm({ ...bottomForm, msg: e.target.value })} placeholder="Message" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white font-black text-xs uppercase tracking-wider">
                Submit →
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* PDF Modal */}
      {modalDoc && (
        <div className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-5xl h-[86vh] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-700">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="font-bold text-sm">{modalDoc.title}</div>
              <div className="flex items-center gap-2">
                <a href={modalDoc.file} target="_blank" rel="noopener noreferrer" download className="px-3 py-1.5 rounded-lg bg-[#C59B27] text-slate-950 text-xs font-bold">
                  Download PDF
                </a>
                <button type="button" onClick={() => setModalDoc(null)} className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe src={modalDoc.file} title={modalDoc.title} className="w-full flex-1 bg-slate-100" />
          </div>
        </div>
      )}
    </div>
  );
}
