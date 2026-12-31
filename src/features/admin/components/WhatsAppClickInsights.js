"use client";

import React, { useEffect, useState, useCallback } from "react";
import { MessageCircle, RefreshCw, Calendar, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

export function WhatsAppClickInsights() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState({ totalClicks: 0, todayClicks: 0, daily: [] });
  const [loading, setLoading] = useState(true);

  const loadClicks = useCallback(async (selectedDays = days) => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/analytics/whatsapp-clicks/daily?days=${selectedDays}`,
        { credentials: "include" }
      );
      const json = await res.json();
      if (json.success) {
        setData({
          totalClicks: json.totalClicks || 0,
          todayClicks: json.todayClicks || 0,
          daily: json.daily || [],
        });
      }
    } catch (err) {
      console.error("Failed to load WhatsApp click stats:", err);
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadClicks(days);
  }, [days, loadClicks]);

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
              WhatsApp Button Clicks (Date-Wise)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tracks every click on WhatsApp buttons across all pages &amp; floating widgets (IST).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300">
            Today: {data.todayClicks}
          </span>
          <span className="rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-black text-slate-800 dark:text-slate-200">
            Total ({days}d): {data.totalClicks}
          </span>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
          <button
            type="button"
            onClick={() => loadClicks(days)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#FF7A00] hover:text-[#FF7A00] transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-xs font-bold text-slate-500 gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading date-wise WhatsApp click data...
        </div>
      ) : data.daily.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          No WhatsApp button clicks recorded in the last {days} days yet. Clicks will appear here automatically as visitors tap WhatsApp buttons.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-4">Date (IST)</th>
                <th className="py-3 px-4">WhatsApp Clicks</th>
                <th className="py-3 px-4">Top Button Source</th>
                <th className="py-3 pl-4">Top Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {data.daily.map((row) => (
                <tr key={row.date} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 pr-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {row.date}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 font-black text-emerald-700 dark:text-emerald-300">
                      {row.clicks}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">
                    {row.topSource}
                  </td>
                  <td className="py-3.5 pl-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {row.topPage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
