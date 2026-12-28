"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/providers/LanguageProvider";
import { ProjectBuyerEnquiry } from "@/features/projects/components/ProjectBuyerEnquiry";
import {
  ChevronLeft,
  ShieldCheck,
  MapPin,
  Info,
  AlertTriangle,
  FileCheck2,
  ExternalLink,
  CalendarClock,
} from "lucide-react";

function formatDateOnly(dateValue) {
  if (!dateValue) return null;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatInr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2).replace(/\.00$/, "")} Lakhs`;
  return `₹${num.toLocaleString("en-IN")}`;
}

export function ProjectDetailClient({ project }) {
  const { t } = useLanguage();

  const title = project.name;
  const tagline = project.tagline || (project.taglineKey ? t(project.taglineKey) : "");
  const description =
    project.description ||
    (project.descKey ? t(project.descKey) : "") ||
    `${project.name} in ${project.location || "Dholera SIR"}.`;

  const isVerified = project.verificationStatus === "verified";
  const safeImage = project.image
    ? project.image.startsWith("/") || project.image.startsWith("http")
      ? project.image
      : `/images/${project.image}`
    : "/images/dholera-smart-city-residential-tp-2026.jpg";

  const minPrice = formatInr(project.priceMin);
  const maxPrice = formatInr(project.priceMax);
  const priceDisplayText =
    minPrice && maxPrice
      ? `${minPrice} – ${maxPrice}`
      : minPrice || project.priceDisplay || "Unavailable / Price on Request";

  const plotCategories = Array.isArray(project.plotSizeCategories)
    ? project.plotSizeCategories
    : [];
  const naPermissions = Array.isArray(project.naPermissions)
    ? project.naPermissions
    : [];
  const evidenceItems = Array.isArray(project.verificationEvidence)
    ? project.verificationEvidence
    : [];
  const lastVerifiedLabel = formatDateOnly(project.lastVerifiedAt);
  const lastPriceLabel = formatDateOnly(project.lastPriceUpdatedAt);
  const hasEvidenceSection =
    evidenceItems.length > 0 || Boolean(lastVerifiedLabel) || Boolean(lastPriceLabel);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.gtag === "function" && project?.slug) {
      window.gtag("event", "project_view", {
        event_category: "project_detail",
        project_slug: project.slug,
        project_id: project.id || "",
        verification_status: project.verificationStatus || "unverified",
      });
    }
  }, [project?.slug, project?.id, project?.verificationStatus]);

  return (
    <div className="bg-white dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors duration-300 min-h-screen pt-12 pb-32">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        {/* Back Link */}
        <Link
          href="/projects"
          className="mb-10 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 transition-colors hover:text-orange-600"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Projects Hub
        </Link>

        {/* Unverified Disclaimer Banner */}
        {!isVerified && (
          <div className="mb-8 rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 p-4 sm:p-5 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-black uppercase tracking-wider">
                Unverified Listing — Pending Independent Verification
              </p>
              <p className="leading-relaxed">
                This listing has not yet completed independent legal, RERA, and pricing verification. Do not treat unverified figures as confirmed availability or current market transaction prices.
              </p>
            </div>
          </div>
        )}

        {/* Hero Info Grid */}
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left Details Column */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-[9px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-xl">
                  {project.category}
                </span>

                {isVerified ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[9px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border border-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Property
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 text-[9px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border border-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Unverified Listing
                  </span>
                )}

                <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[9px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl">
                  <Info className="h-3.5 w-3.5" />
                  RERA: {project.reraStatus || "Pending Verification"}
                </span>
              </div>

              <h1 className="font-display text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white md:text-5xl leading-tight">
                {title}
              </h1>

              {project.developer && (
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Developer: {project.developer}
                  {project.surveyNumbers ? ` • Survey Nos. ${project.surveyNumbers}` : ""}
                  {project.totalPlannedPlots ? ` • ${project.totalPlannedPlots} Planned Plots` : ""}
                </p>
              )}

              {tagline && tagline !== project.taglineKey && (
                <p className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {tagline}
                </p>
              )}
            </div>

            {/* Project Image */}
            <div className="relative h-64 md:h-96 w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm">
              <Image
                src={safeImage}
                alt={project.name}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-slate-950/10" />
            </div>

            {/* Overview Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-6 sm:p-10 shadow-sm space-y-6">
              <h2 className="font-display text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                Project Overview &amp; Status
              </h2>

              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                {description}
              </p>

              {/* Key Commercial & Legal Metadata */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 grid gap-6 sm:grid-cols-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Asking Price
                  </span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                    {priceDisplayText}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    RERA Status
                  </span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                    {project.reraStatus || "Pending Verification"}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Offering
                  </span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                    {project.offering || "Plotted Development"}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Internal Roads
                  </span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                    {project.roadWidth || "Per Proposed Layout"}
                  </p>
                </div>
              </div>

              {/* Structured Plot-Size Categories (Carpet vs SBU) */}
              {plotCategories.length > 0 ? (
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white">
                      Planned Plot-Size Categories (Area Table 03-08-2026)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      These figures represent the area table&apos;s planned categories, not confirmed currently available plots.
                    </p>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/80 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        <tr>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">Carpet Area (Sq. Yd.)</th>
                          <th className="px-4 py-3">Super Built-Up / SBU (Sq. Yd.)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {plotCategories.map((cat) => (
                          <tr key={cat.category} className="bg-white dark:bg-slate-900">
                            <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                              {cat.category}
                            </td>
                            <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                              {cat.carpetSqYd} sq. yd. carpet
                            </td>
                            <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                              {cat.sbuSqYd} sq. yd. SBU
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                project.plotSizes && (
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Plot Sizes
                    </span>
                    <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                      {project.plotSizes}
                    </p>
                  </div>
                )
              )}

              {/* Separate Survey-Wise NA Permissions */}
              {naPermissions.length > 0 ? (
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4 text-[#FF7A00]" />
                    Survey-Wise NA Permissions (Recorded Separately)
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {naPermissions.map((perm) => (
                      <div
                        key={perm.surveyNumber}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-1"
                      >
                        <div className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                          Survey No. {perm.surveyNumber}: {perm.useType}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Order No. {perm.orderNo} ({perm.orderDate})
                        </div>
                        {perm.areaSqM && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Area: {Number(perm.areaSqM).toLocaleString("en-IN")} sq. m.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                project.zoning && (
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Zoning Designation
                    </span>
                    <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                      {project.zoning}
                    </p>
                  </div>
                )
              )}
            </div>

            {/* Evidence & Last-Updated Section (rendered only when actual data exists) */}
            {hasEvidenceSection && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-6 sm:p-10 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                    Verification Evidence &amp; Record Dates
                  </h2>
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${
                      isVerified
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    {isVerified ? "Independently Verified" : "Not Yet Independently Verified"}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Last Legal Verification
                    </span>
                    <p className="text-sm font-black text-slate-900 dark:text-white">
                      {lastVerifiedLabel || "Pending Independent Review"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Last Price Verification
                    </span>
                    <p className="text-sm font-black text-slate-900 dark:text-white">
                      {lastPriceLabel || "Not Verified"}
                    </p>
                  </div>
                </div>

                {evidenceItems.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isVerified
                        ? "Independently Verified Supporting Documents"
                        : "Developer-Provided & Referenced Documents (Pending Independent Verification)"}
                    </div>
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      {evidenceItems.map((doc, idx) => (
                        <li
                          key={`${doc.pdfId || doc.sourceFilename || idx}`}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {doc.purpose || doc.title}
                            </div>
                            {doc.sourceFilename && (
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Source: {doc.sourceFilename}
                              </div>
                            )}
                          </div>
                          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                            {isVerified ? "Verified" : "Document on File"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Map & Action Column */}
          <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-orange-600" />
                  <span className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white font-display">
                    Location Details
                  </span>
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {project.tpZone || "Dholera Region"}
                </span>
              </div>

              {project.mapUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900 h-[300px] flex">
                  <iframe
                    title={`${project.name} Google Map Location`}
                    src={project.mapUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    allowFullScreen
                  />
                </div>
              ) : null}

              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Project Location
                </span>
                <p className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase leading-tight">
                  {project.location || "Dholera SIR, Gujarat"}
                </p>
              </div>
            </div>

            {/* Project Enquiry Form */}
            <ProjectBuyerEnquiry project={project} />

            {/* Utility Links Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-6 space-y-3 shadow-sm">
              {project.slug === "final-dholera-report" && (
                <a
                  href="/Final_Dholera_Report.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-orange-600 text-white text-xs font-black uppercase tracking-widest hover:bg-orange-700 transition-all"
                >
                  <ExternalLink className="h-4 w-4" />
                  View PDF Report
                </a>
              )}
              <Link
                href="/clearance-engine"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-black uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
              >
                Verify via Clearance Engine
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
