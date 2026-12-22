"use client";

import { Users, UserPlus, CheckCircle2, Smartphone, MessageSquare } from "lucide-react";

export function LeadsStats({ leads, whatsappStats }) {
  const total = leads.length;
  const newLeads = leads.filter((l) => l.status === "New").length;
  const converted = leads.filter((l) => l.status === "Converted").length;
  const syncedAppUsers = leads.filter(
    (l) => Boolean(l.user_id) || l.source === "App Signup" || l.source === "Web Investor Portal"
  ).length;

  const waSent = whatsappStats?.totalSent ?? whatsappStats?.totalClicks ?? 0;
  const waFailed = whatsappStats?.totalFailed ?? 0;
  const waSkipped = whatsappStats?.totalSkipped ?? 0;

  const stats = [
    {
      label: "Total Leads",
      value: total,
      sub: `${newLeads} new inquiries`,
      icon: Users,
      color: "border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white bg-white dark:bg-slate-900",
    },
    {
      label: "Synced App Users",
      value: syncedAppUsers,
      sub: "Linked Investor Accounts",
      icon: Smartphone,
      color: "border-orange-300 dark:border-orange-900/50 text-orange-600 dark:text-orange-400 bg-orange-50/70 dark:bg-orange-600/10",
    },
    {
      label: "New Inquiries",
      value: newLeads,
      sub: "Awaiting follow-up",
      icon: UserPlus,
      color: "border-amber-300 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-600/10",
    },
    {
      label: "Converted",
      value: converted,
      sub: "Verified conversions",
      icon: CheckCircle2,
      color: "border-emerald-300 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-600/10",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 transition-colors duration-300">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`flex items-center justify-between rounded-3xl border-2 p-6 shadow-sm transition-all hover:shadow-md ${stat.color}`}
          >
            <div className="space-y-1">
              <p className="text-xs font-black uppercase tracking-widest opacity-75">{stat.label}</p>
              <p className="text-3xl font-black tracking-tighter">{stat.value}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">{stat.sub}</p>
            </div>
            <stat.icon className="h-9 w-9 opacity-25 shrink-0" />
          </div>
        ))}
      </div>

      {whatsappStats && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                WhatsApp Cloud Delivery Status
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Non-blocking Meta delivery telemetry across signups &amp; CRM alerts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-black uppercase tracking-wider">
            <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-emerald-700 dark:text-emerald-300">
              Sent: {waSent}
            </span>
            <span className="rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3 py-1 text-amber-700 dark:text-amber-300">
              Skipped: {waSkipped}
            </span>
            <span className="rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3 py-1 text-red-700 dark:text-red-300">
              Failed: {waFailed}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
