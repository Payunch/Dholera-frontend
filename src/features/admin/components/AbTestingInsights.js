"use client";

import React, { useState, useEffect, useCallback } from 'react';
import {
  FlaskConical,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Loader2,
  ShieldAlert
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

function StatusBadge({ status, winner, confidencePct }) {
  if (status === 'significant') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Winner: Variant {winner} ({confidencePct}% conf.)
      </span>
    );
  }
  if (status === 'inconclusive') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
        Inconclusive (p &ge; 0.05)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">
      <Clock className="h-3.5 w-3.5" />
      Collecting Data &bull; Do Not Peek
    </span>
  );
}

export const AbTestingInsights = () => {
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadResults = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/ab-results`, { credentials: 'include' });
      const data = await res.json();
      if (data.success && Array.isArray(data.experiments)) {
        setExperiments(data.experiments);
      }
    } catch (err) {
      console.error('Failed to load A/B experiment results:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function initResults() {
      try {
        const res = await fetch(`${API_BASE_URL}/analytics/ab-results`, { credentials: 'include' });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.experiments)) {
          setExperiments(data.experiments);
        }
      } catch (err) {
        console.error('Failed to load A/B experiment results:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    initResults();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-16">
        <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 md:p-10 shadow-xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <FlaskConical className="h-6 w-6 text-orange-600" /> A/B Website Experimentation
          </h3>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">
            50/50 cookie-persistent split testing with Two-Proportion Z-Test significance (95% confidence / p &lt; 0.05)
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadResults(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:border-orange-500 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Stats
        </button>
      </div>

      {/* Statistical Governance Guardrail Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-4 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
        <div className="space-y-1">
          <p className="font-black uppercase tracking-wider text-[11px]">Experiment Governance Rules</p>
          <p className="font-medium leading-relaxed">
            Wait for at least <strong>100 exposures per variant</strong> across a full weekly cycle and <strong>p &lt; 0.05</strong> before deploying a winner. Always review the Paid vs. Organic segment breakdown below to prevent Simpson&apos;s Paradox.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {experiments.map((exp) => {
          const { overall, segments = [] } = exp;
          const activeSegments = segments.filter((s) => s.exposuresA > 0 || s.exposuresB > 0);

          return (
            <div
              key={exp.name}
              className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 p-6 space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-orange-500/10 border border-orange-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">
                      {exp.page}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{exp.name}</span>
                  </div>
                  <h4 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white mt-2">
                    {exp.title}
                  </h4>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Goal: {exp.goal}
                  </p>
                </div>
                <StatusBadge
                  status={overall.governanceStatus}
                  winner={overall.winner}
                  confidencePct={overall.confidencePct}
                />
              </div>

              {/* Variant A vs Variant B */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    {exp.variantALabel}
                  </p>
                  <p className="text-3xl font-black text-slate-900 dark:text-white">{overall.crA}%</p>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {overall.conversionsA} conversions / {overall.exposuresA} exposures
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">
                    {exp.variantBLabel}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-black text-slate-900 dark:text-white">{overall.crB}%</p>
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-black ${
                        overall.relativeLiftPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                      }`}
                    >
                      <TrendingUp className="h-3 w-3" />
                      {overall.relativeLiftPct >= 0 ? '+' : ''}
                      {overall.relativeLiftPct}%
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {overall.conversionsB} conversions / {overall.exposuresB} exposures
                  </p>
                </div>
              </div>

              {/* Statistical Summary Strip */}
              <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 text-center">
                <div>
                  <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Z-Score</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{overall.zScore}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">p-Value</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{overall.pValue}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Confidence</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{overall.confidencePct}%</span>
                </div>
              </div>

              {/* Traffic Segmentation Breakdown */}
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Search &amp; Channel Segmentation (Paid vs. Organic)
                </p>
                {activeSegments.length === 0 ? (
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5">
                    No visitor exposures recorded yet. Live exposures &amp; conversions will populate here automatically.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400">
                          <th className="px-3 py-2">Segment</th>
                          <th className="px-3 py-2 text-center">Control A</th>
                          <th className="px-3 py-2 text-center">Variation B</th>
                          <th className="px-3 py-2 text-right">Lift</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activeSegments.map((seg) => (
                          <tr key={seg.segment}>
                            <td className="px-3 py-2 font-black uppercase text-slate-700 dark:text-slate-200">
                              {seg.segment}
                            </td>
                            <td className="px-3 py-2 text-center font-semibold text-slate-600 dark:text-slate-300">
                              {seg.crA}% ({seg.conversionsA}/{seg.exposuresA})
                            </td>
                            <td className="px-3 py-2 text-center font-semibold text-slate-600 dark:text-slate-300">
                              {seg.crB}% ({seg.conversionsB}/{seg.exposuresB})
                            </td>
                            <td className="px-3 py-2 text-right font-black text-slate-900 dark:text-white">
                              {seg.relativeLiftPct >= 0 ? '+' : ''}
                              {seg.relativeLiftPct}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
