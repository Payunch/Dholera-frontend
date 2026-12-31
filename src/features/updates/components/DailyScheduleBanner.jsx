"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Radio, CheckCircle2, Clock, Smartphone } from "lucide-react";

const DAILY_SLOTS = [
  { id: "web_06", label: "6 AM", min: 360, channel: "Web" },
  { id: "app_08", label: "8 AM", min: 480, channel: "App + Web" },
  { id: "web_10", label: "10 AM", min: 600, channel: "Web" },
  { id: "app_12", label: "12 PM", min: 720, channel: "App + Web" },
  { id: "web_14", label: "2 PM", min: 840, channel: "Web" },
  { id: "app_16", label: "4 PM", min: 960, channel: "App + Web" },
  { id: "web_18", label: "6 PM", min: 1080, channel: "Web" },
];

function getIstMinutesNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export function DailyScheduleBanner({ compact = false }) {
  const [istMin, setIstMin] = useState(null);

  useEffect(() => {
    setIstMin(getIstMinutesNow());
    const id = setInterval(() => setIstMin(getIstMinutesNow()), 60_000);
    return () => clearInterval(id);
  }, []);

  const nextSlot = istMin === null ? null : DAILY_SLOTS.find((s) => s.min > istMin) || null;
  const publishedCount = istMin === null ? 7 : DAILY_SLOTS.filter((s) => istMin >= s.min).length;

  return (
    <div
      data-testid="daily-schedule-banner"
      className={
        compact
          ? "rounded-2xl border border-orange-200/80 dark:border-orange-500/20 bg-gradient-to-r from-orange-50 via-amber-50/60 to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 p-4 sm:p-5 shadow-sm"
          : "rounded-2xl border border-orange-200/90 dark:border-orange-500/25 bg-gradient-to-r from-orange-50 via-amber-50/70 to-white dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 p-4 sm:p-6 shadow-sm"
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#FF7A00]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF7A00]" />
            </span>
            <Radio className="h-3.5 w-3.5" />
            <span>7 Daily Dholera Briefings • 30 Mins Early in App (6 AM – 6 PM IST)</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
            {istMin === null
              ? "Verified ground, TP scheme, airport & semiconductor updates published 7 times daily — get every briefing 30 mins early in the App."
              : nextSlot
                ? `${publishedCount}/7 editions live on Web • Next briefing drops in App 30 mins before ${nextSlot.label} IST.`
                : "All 7/7 daily editions live today • Next cycle starts tomorrow at 5:30 AM IST in the App."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {DAILY_SLOTS.map((slot) => {
            const isLive = istMin !== null && istMin >= slot.min;
            const isNext = nextSlot?.id === slot.id;
            return (
              <span
                key={slot.id}
                title={`${slot.label} IST (${slot.channel})`}
                className={
                  isNext
                    ? "inline-flex items-center gap-1 rounded-full border border-orange-500 bg-orange-600 text-white px-2.5 py-1 text-[10px] font-black uppercase tracking-wider shadow-sm"
                    : isLive
                      ? "inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                      : "inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                }
              >
                {isLive ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {slot.label}
              </span>
            );
          })}
          <Link
            href="/download"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-[#FF7A00] dark:hover:bg-[#FF7A00] dark:hover:text-white px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors shadow-sm"
          >
            <Smartphone className="h-3 w-3" />
            <span>Get It First in App</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
