"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  ShieldCheck,
  CalendarClock,
  ExternalLink,
  MessageCircle,
  ArrowDownRight,
} from "lucide-react";
import { apiClient } from "@/lib/api";

const DEFAULT_WHATSAPP = "919265496846";

function formatInrShort(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1).replace(/\.0$/, "")} L`;
  return `₹${num.toLocaleString("en-IN")}`;
}

function formatDateLabel(dateValue) {
  if (!dateValue) return null;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function normalizeWhatsappNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return DEFAULT_WHATSAPP;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function scoreTopicMatch(project, blogTitle = "", blogTags = "", blogSlug = "") {
  const haystack = `${blogTitle} ${blogTags} ${blogSlug}`.toLowerCase();
  const fields = [
    project.tpZone,
    project.location,
    project.zoning,
    project.category,
    project.name,
  ]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());

  let score = 0;
  for (const field of fields) {
    const tokens = field.split(/[\s,/-]+/).filter((t) => t.length >= 2);
    for (const token of tokens) {
      if (haystack.includes(token)) score += 2;
    }
  }
  return score;
}

function trackWhatsAppClick(project, blogSlug) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", "whatsapp_click", {
      event_category: "blog_conversion",
      event_label: project.name || project.slug,
      blog_slug: blogSlug,
      project_id: project.id,
    });
  }
}

export function BlogPropertyMatches({
  blogTitle = "",
  blogTags = "",
  blogSlug = "",
  onSelectProject,
}) {
  const [projects, setProjects] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .get("/content/projects?verifiedOnly=true")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        const verified = list.filter((p) => p && p.verificationStatus === "verified");
        setProjects(verified);
      })
      .catch(() => {
        if (active) setProjects([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const matchedProjects = useMemo(() => {
    if (!projects.length) return [];
    return [...projects]
      .sort(
        (a, b) =>
          scoreTopicMatch(b, blogTitle, blogTags, blogSlug) -
          scoreTopicMatch(a, blogTitle, blogTags, blogSlug)
      )
      .slice(0, 3);
  }, [projects, blogTitle, blogTags, blogSlug]);

  if (!loaded || matchedProjects.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Verified Dholera Property Matches"
      className="my-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Plot Inventory
          </span>
          <h2 className="mt-1 text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Matching Verified Dholera Plots
          </h2>
        </div>
        <Link
          href="/projects"
          className="text-xs font-black uppercase tracking-wider text-[#FF7A00] hover:underline"
        >
          View All Projects
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matchedProjects.map((project) => {
          const minPrice = formatInrShort(project.priceMin);
          const maxPrice = formatInrShort(project.priceMax);
          const priceLabel =
            minPrice && maxPrice
              ? `${minPrice} – ${maxPrice}`
              : minPrice || maxPrice || "Price on Request";
          const verifiedDate = formatDateLabel(project.lastVerifiedAt);
          const priceDate = formatDateLabel(project.lastPriceUpdatedAt);
          const waNumber = normalizeWhatsappNumber(project.whatsappNumber);
          const waMessage = encodeURIComponent(
            `Hello, I am interested in "${project.name}" (${project.tpZone || project.location || "Dholera SIR"}) from article: ${blogSlug}. Please share layout, NA/Form-F status, and current availability.`
          );
          const waUrl = `https://wa.me/${waNumber}?text=${waMessage}`;
          const detailUrl = project.projectUrl || `/projects/${project.slug}`;

          return (
            <article
              key={project.id || project.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </span>
                  {project.tpZone && (
                    <span className="rounded-full bg-orange-50 dark:bg-orange-950/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FF7A00]">
                      {project.tpZone}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-base font-black text-slate-900 dark:text-white leading-snug">
                  {project.name}
                </h3>

                {project.location && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{project.location}</span>
                  </p>
                )}

                <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 space-y-1">
                  <div className="text-sm font-black text-slate-900 dark:text-white">
                    {priceLabel}
                  </div>
                  {project.plotSizes && (
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Sizes: <span className="font-semibold">{project.plotSizes}</span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                  {project.naStatus && (
                    <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-300">
                      NA: {project.naStatus}
                    </span>
                  )}
                  {project.formFStatus && (
                    <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-300">
                      Form-F: {project.formFStatus}
                    </span>
                  )}
                  {project.reraStatus && (
                    <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-300">
                      RERA: {project.reraStatus}
                    </span>
                  )}
                </div>

                {(verifiedDate || priceDate) && (
                  <p className="mt-2.5 flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                    <CalendarClock className="h-3 w-3 shrink-0" />
                    <span>
                      {priceDate ? `Price updated ${priceDate}` : `Verified ${verifiedDate}`}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectProject?.(project)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#FF7A00] hover:bg-orange-600 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors"
                  >
                    <span>Enquire</span>
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackWhatsAppClick(project, blogSlug)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
                <Link
                  href={detailUrl}
                  className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-[#FF7A00]"
                >
                  <span>View Plot Specs</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
