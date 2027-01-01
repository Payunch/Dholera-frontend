"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Download, Sparkles, Zap } from "lucide-react";

export function AppEarlyAccessBanner({ className = "" }) {
  return (
    <div
      className={`rounded-3xl border border-orange-500/30 bg-gradient-to-r from-[#0B132B] via-[#111C3A] to-[#1E293B] p-5 sm:p-7 text-white shadow-xl ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/15 border border-orange-400/30 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-orange-300">
            <Zap className="h-3.5 w-3.5 text-orange-400" />
            <span>App-First Early Access • Latest v1.0.6+9</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
            Get All 7 Daily Dholera Blogs <span className="text-[#FF7A00]">30 Mins Early</span> Inside Our App
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Don’t wait for the website release. Install the lightweight Dholera App (30.6–36.7 MB Android split APKs, iPhone Safari App, or Windows Desktop App) for instant push alerts on Dholera Airport, TP Maps, and NA plots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/download"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#FF7A00] hover:bg-orange-500 !text-white px-6 py-3.5 text-xs font-black uppercase tracking-[0.18em] shadow-lg shadow-orange-600/25 transition-all hover:-translate-y-0.5"
          >
            <Download className="h-4 w-4" />
            <span>Download Latest App</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Free • Android, iOS &amp; Win
          </span>
        </div>
      </div>
    </div>
  );
}
