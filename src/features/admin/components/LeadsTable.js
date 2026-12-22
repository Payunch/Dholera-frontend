"use client";

import React, { useState, useMemo, useCallback } from "react";
import { MaterialReactTable, useMaterialReactTable } from "material-react-table";
import {
  MessageSquare,
  Phone,
  Info,
  Eye,
  EyeOff,
  Clock,
  ShieldCheck,
  Monitor,
  X,
  Globe,
  Calendar,
  Trash2,
  Target,
  Smartphone,
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api";

function maskPhoneNumber(phone) {
  if (!phone) return "—";
  const str = String(phone).trim();
  if (str.length < 8) return str;
  const prefix = str.slice(0, 4);
  const suffix = str.slice(-2);
  return `${prefix}****${suffix}`;
}

function parseInvestorPreferences(raw) {
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function LeadsTable({ leads: initialLeads }) {
  const [overrides, setOverrides] = useState({});
  const [deletedIds, setDeletedIds] = useState(() => new Set());
  const [selectedLead, setSelectedLead] = useState(null);
  const [viewMode, setViewMode] = useState("table");
  const [revealedPhones, setRevealedPhones] = useState({});

  const leads = useMemo(() => {
    const base = Array.isArray(initialLeads) ? initialLeads : [];
    return base
      .filter((l) => !deletedIds.has(l.id))
      .map((l) => (overrides[l.id] ? { ...l, ...overrides[l.id] } : l));
  }, [initialLeads, overrides, deletedIds]);

  const toggleRevealPhone = useCallback((leadId) => {
    setRevealedPhones((prev) => ({
      ...prev,
      [leadId]: !prev[leadId],
    }));
  }, []);

  const handleStatusChange = useCallback(async (leadId, newStatus) => {
    try {
      const { fetchCsrfToken } = await import("@/utils/csrf");
      const csrf = await fetchCsrfToken();
      await apiClient.put(
        `/leads/${leadId}/status`,
        { status: newStatus },
        { headers: { "X-CSRF-Token": csrf || "" } }
      );
      setOverrides((prev) => ({
        ...prev,
        [leadId]: { ...(prev[leadId] || {}), status: newStatus },
      }));
    } catch (err) {
      console.error("Failed to update status", err);
      alert("Failed to update status.");
    }
  }, []);

  const handleDeleteLead = useCallback(
    async (leadId) => {
      if (!confirm("Are you sure you want to permanently delete this lead?")) return;
      try {
        const { fetchCsrfToken } = await import("@/utils/csrf");
        const csrf = await fetchCsrfToken();
        await apiClient.delete(`/leads/${leadId}`, {
          headers: { "X-CSRF-Token": csrf || "" },
        });
        setDeletedIds((prev) => {
          const next = new Set(prev);
          next.add(leadId);
          return next;
        });
        if (selectedLead?.id === leadId) setSelectedLead(null);
      } catch (err) {
        console.error("Failed to delete lead", err);
        alert("Failed to delete lead.");
      }
    },
    [selectedLead]
  );

  const columns = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Investor Name",
        Cell: ({ row }) => {
          const lead = row.original;
          const isRevealed = Boolean(revealedPhones[lead.id]);
          const displayPhone = isRevealed ? lead.phone : maskPhoneNumber(lead.phone);
          const isSyncedUser =
            Boolean(lead.user_id) ||
            lead.source === "App Signup" ||
            lead.source === "Web Investor Portal";

          return (
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-slate-900 dark:text-white">{lead.name}</span>
                {lead.is_pro && <ShieldCheck className="h-4 w-4 text-orange-600" />}
                {isSyncedUser && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-orange-500/15 border border-orange-500/30 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-orange-600 dark:text-orange-400">
                    <Smartphone className="h-2.5 w-2.5" />
                    {lead.user_id ? `User #${lead.user_id}` : "App Signup"}
                  </span>
                )}
                {lead.score !== undefined && lead.score > 0 && (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-tight",
                      lead.score > 150 ? "bg-red-600 text-white" : "bg-orange-500 text-white"
                    )}
                  >
                    Score: {lead.score}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono">
                  {displayPhone}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRevealPhone(lead.id);
                  }}
                  className="text-slate-400 hover:text-orange-600 transition-colors p-0.5"
                  title={isRevealed ? "Click to mask" : "Click to reveal phone"}
                >
                  {isRevealed ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </button>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "source",
        header: "Lead Source & Profile",
        Cell: ({ row }) => {
          const lead = row.original;
          const isGoogleAds =
            lead.utm_source === "google_ads" ||
            lead.source?.toLowerCase().includes("google") ||
            lead.campaign_id;
          const prefs = parseInvestorPreferences(lead.investor_preferences);

          return (
            <div className="flex flex-col gap-1 max-w-[240px]">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {lead.source || "Website"}
              </span>
              {prefs && (prefs.goal || prefs.budgetRange || (prefs.preferredTp && prefs.preferredTp.length > 0)) && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md w-fit">
                  <Compass className="h-3 w-3 shrink-0" />
                  <span className="truncate max-w-[200px]">
                    {[
                      prefs.goal,
                      prefs.budgetRange,
                      Array.isArray(prefs.preferredTp) ? prefs.preferredTp.join(",") : "",
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </span>
                </span>
              )}
              {isGoogleAds ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full w-fit">
                  <Target className="h-3 w-3" /> Google Ads
                </span>
              ) : lead.utm_source ? (
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  UTM: {lead.utm_source}
                </span>
              ) : null}
              {lead.notes && (
                <span className="text-[10px] text-slate-500 line-clamp-1 italic" title={lead.notes}>
                  {lead.notes}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "intelligence",
        header: "Intelligence & WA",
        Cell: ({ row }) => {
          const lead = row.original;
          const waCount = lead.whatsapp_sent_count || 0;
          return (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                <Clock className="h-3 w-3" />{" "}
                {lead.totalTimeSpent ? Math.round(lead.totalTimeSpent / 60) : 0} Mins
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                <Eye className="h-3 w-3" /> {lead.visitedPages?.length || 0} Pages
              </div>
              <div
                className={cn(
                  "flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider",
                  waCount > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                )}
              >
                <MessageSquare className="h-3 w-3" />
                <span>WA: {waCount > 0 ? `${waCount} sent` : "Not sent"}</span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        Cell: ({ row }) => {
          const lead = row.original;
          return (
            <div>
              <select
                value={lead.status}
                onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest border border-slate-200 outline-none cursor-pointer appearance-none",
                  lead.status === "New"
                    ? "bg-orange-100 text-orange-600"
                    : lead.status === "Converted"
                    ? "bg-green-100 text-green-700"
                    : lead.status === "Site Visit"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-blue-100 text-blue-600"
                )}
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Site Visit">Site Visit</option>
                <option value="Converted">Converted</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Not Interested">Not Interested</option>
                <option value="Lost">Lost</option>
              </select>
            </div>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Received On",
        Cell: ({ row }) => {
          const lead = row.original;
          const date = lead.createdAt ? new Date(lead.createdAt) : null;
          if (!date) return <span className="text-xs text-slate-400">-</span>;
          return (
            <div className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>
                {date.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span className="text-[10px] text-slate-500 font-normal">
                {date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const lead = row.original;
          return (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedLead(lead)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-500 hover:bg-slate-900 hover:text-white transition-all"
                title="View Full DB Details"
              >
                <Info className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDeleteLead(lead.id)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-500 hover:bg-red-500 hover:text-white transition-all"
                title="Delete Lead"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        },
      },
    ],
    [revealedPhones, toggleRevealPhone, handleStatusChange, handleDeleteLead]
  );

  const table = useMaterialReactTable({
    columns,
    data: leads,
    enableGlobalFilter: true,
    enableColumnFilters: true,
    enableSorting: true,
    enablePagination: true,
    muiTablePaperProps: {
      elevation: 0,
      className: "bg-white shadow-none rounded-3xl",
    },
    muiTableHeadCellProps: {
      className: "bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-xs",
    },
    muiTableBodyRowProps: {
      className: "hover:bg-slate-50 transition-colors cursor-pointer",
    },
    initialState: {
      pagination: { pageSize: 20, pageIndex: 0 },
    },
  });

  const selectedPrefs = selectedLead ? parseInvestorPreferences(selectedLead.investor_preferences) : null;

  return (
    <>
      <div className="overflow-hidden bg-white dark:bg-slate-900 shadow-xl rounded-[2.5rem] border border-slate-100 dark:border-slate-800 transition-colors">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50 dark:bg-slate-800/50">
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              Leads Database
            </h3>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              Live Client &amp; App User Stream
            </span>
          </div>
          <div className="flex bg-slate-200/60 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode("table")}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                viewMode === "table"
                  ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              )}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                viewMode === "kanban"
                  ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              )}
            >
              Kanban
            </button>
          </div>
        </div>
        <div className="p-4 overflow-x-auto min-h-[60vh]">
          {viewMode === "table" ? (
            <MaterialReactTable table={table} />
          ) : (
            <div className="flex gap-4 min-w-max pb-4 h-full items-start">
              {["New", "Contacted", "Site Visit", "Follow-up", "Converted", "Not Interested", "Lost"].map(
                (status) => {
                  const columnLeads = leads.filter((l) => (l.status || "New") === status);
                  return (
                    <div
                      key={status}
                      className="w-80 bg-slate-50/50 dark:bg-slate-800/40 rounded-[2rem] border border-slate-100 dark:border-slate-700/60 p-4 flex flex-col gap-4"
                    >
                      <div className="flex justify-between items-center px-2">
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">
                          {status}
                        </h4>
                        <span className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {columnLeads.length}
                        </span>
                      </div>
                      <div className="flex flex-col gap-3">
                        {columnLeads.map((lead) => (
                          <div
                            key={lead.id}
                            onClick={() => setSelectedLead(lead)}
                            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-orange-500 dark:hover:border-orange-500 transition-all cursor-pointer group"
                          >
                            <div className="flex justify-between items-start mb-2 gap-2">
                              <span className="font-bold text-slate-900 dark:text-white text-sm truncate">
                                {lead.name}
                              </span>
                              {lead.score > 0 && (
                                <span
                                  className={cn(
                                    "rounded-md px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-tight shrink-0",
                                    lead.score > 150 ? "bg-red-600 text-white" : "bg-orange-500 text-white"
                                  )}
                                >
                                  {lead.score}
                                </span>
                              )}
                            </div>
                            {lead.user_id && (
                              <span className="inline-flex items-center gap-1 rounded bg-orange-500/15 px-1.5 py-0.5 text-[9px] font-black uppercase text-orange-600 dark:text-orange-400 mb-2">
                                <Smartphone className="h-2.5 w-2.5" /> App User #{lead.user_id}
                              </span>
                            )}
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">
                              <Phone className="h-3 w-3" />
                              <span className="font-mono">
                                {revealedPhones[lead.id] ? lead.phone : maskPhoneNumber(lead.phone)}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleRevealPhone(lead.id);
                                }}
                                className="text-slate-400 hover:text-orange-600 p-0.5 transition-colors"
                                title={revealedPhones[lead.id] ? "Click to mask" : "Click to reveal phone"}
                              >
                                {revealedPhones[lead.id] ? (
                                  <EyeOff className="h-3 w-3" />
                                ) : (
                                  <Eye className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-700">
                              <div className="flex gap-2">
                                <span
                                  className="flex items-center gap-1 text-[10px] font-bold text-slate-400"
                                  title="Time Spent"
                                >
                                  <Clock className="h-3 w-3" /> {Math.round((lead.totalTimeSpent || 0) / 60)}m
                                </span>
                              </div>
                              <select
                                value={lead.status || "New"}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                                className="text-[9px] font-bold uppercase tracking-widest bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg px-2 py-1 outline-none focus:border-orange-500"
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Site Visit">Site Visit</option>
                                <option value="Follow-up">Follow-up</option>
                                <option value="Converted">Converted</option>
                                <option value="Not Interested">Not Interested</option>
                                <option value="Lost">Lost</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>
      </div>

      {/* Deep Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
            <div className="p-8 text-slate-900 dark:text-white flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-2xl font-black uppercase tracking-tight">{selectedLead.name}</h3>
                  {selectedLead.user_id && (
                    <span className="rounded-lg bg-orange-500/15 border border-orange-500/30 px-2.5 py-0.5 text-[10px] font-black uppercase text-orange-600 dark:text-orange-400">
                      AppUser #{selectedLead.user_id}
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-2">
                  <span>Lead ID: {selectedLead.id}</span>
                  <span>&bull;</span>
                  <span className="font-mono">
                    {revealedPhones[selectedLead.id]
                      ? selectedLead.phone
                      : maskPhoneNumber(selectedLead.phone)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleRevealPhone(selectedLead.id)}
                    className="text-slate-400 hover:text-orange-600 transition-colors p-0.5"
                    title={revealedPhones[selectedLead.id] ? "Click to mask" : "Click to reveal phone"}
                  >
                    {revealedPhones[selectedLead.id] ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </p>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 hover:text-red-500 transition-all"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Intelligence Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  {
                    icon: Clock,
                    label: "Time Spent",
                    value: `${Math.round((selectedLead.totalTimeSpent || 0) / 60)}m`,
                  },
                  {
                    icon: Eye,
                    label: "Views",
                    value: `${selectedLead.total_sessions || 0} Sessions`,
                  },
                  {
                    icon: Monitor,
                    label: "Last IP",
                    value: selectedLead.sessions?.[0]?.ip || "Unknown",
                  },
                  {
                    icon: Globe,
                    label: "Source",
                    value: selectedLead.source || "Direct",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm"
                  >
                    <item.icon className="h-4 w-4 text-orange-600 mb-2" />
                    <span className="block text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      {item.label}
                    </span>
                    <span className="block text-xs font-black text-slate-900 dark:text-white mt-1">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Investor Preferences Summary */}
              {selectedPrefs && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600 flex items-center gap-2">
                    <Compass className="h-3 w-3" /> Investor Onboarding Preferences
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 rounded-2xl p-4 text-xs">
                    <div>
                      <span className="block text-[9px] font-black uppercase text-slate-500">Goal</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {selectedPrefs.goal || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-black uppercase text-slate-500">Budget</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {selectedPrefs.budgetRange || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-black uppercase text-slate-500">TP Zones</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {Array.isArray(selectedPrefs.preferredTp)
                          ? selectedPrefs.preferredTp.join(", ")
                          : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-black uppercase text-slate-500">Horizon</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {selectedPrefs.horizon || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-black uppercase text-slate-500">Site Visit</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {selectedPrefs.siteVisitInterest ? "Requested" : "Not requested"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Interest Analysis */}
              {selectedLead.interest_profile && (
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-600 flex items-center gap-2">
                    <ShieldCheck className="h-3 w-3" /> AI Interest Analysis
                  </h4>
                  <div className="bg-orange-50/50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-3xl p-6">
                    {(() => {
                      try {
                        const profile = JSON.parse(selectedLead.interest_profile);
                        return (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                                Lead Category
                              </span>
                              <span
                                className={cn(
                                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                  profile.category === "Hot"
                                    ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                                    : profile.category === "Warm"
                                    ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                                    : "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                )}
                              >
                                {profile.category}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                                Top Interests
                              </span>
                              <div className="flex gap-1">
                                {(profile.topInterests || []).map((interest, idx) => (
                                  <span
                                    key={idx}
                                    className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tight text-slate-700 dark:text-slate-300"
                                  >
                                    {interest}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      } catch {
                        return (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Analysis pending...
                          </p>
                        );
                      }
                    })()}
                  </div>
                </div>
              )}

              {/* Ad Campaign / Google Ads */}
              {(selectedLead.utm_source === "google_ads" || selectedLead.campaign_id) && (
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 flex items-center gap-2">
                    <Target className="h-3 w-3" /> Google Ads Tracking
                  </h4>
                  <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          Campaign ID
                        </span>
                        <span className="block text-xs font-black text-slate-900 dark:text-white mt-1">
                          {selectedLead.campaign_id || "Unknown"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          GCLID (Click ID)
                        </span>
                        <span className="block text-xs font-black text-slate-900 dark:text-white mt-1 break-all">
                          {selectedLead.gcl_id || "Direct Lead Form"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Technical Details */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Monitor className="h-3 w-3" /> Technical Fingerprint
                </h4>
                <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 text-slate-600 dark:text-slate-400 font-mono text-[10px] break-all leading-relaxed border border-slate-100 dark:border-slate-800 shadow-inner">
                  {selectedLead.browserFingerprint || "No fingerprint captured"}
                </div>
              </div>

              {/* Journey / Pages */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Calendar className="h-3 w-3" /> Activity History
                </h4>
                <div className="space-y-2">
                  {selectedLead.visitedPages && selectedLead.visitedPages.length > 0 ? (
                    selectedLead.visitedPages.map((page, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl"
                      >
                        <div className="h-6 w-6 rounded-lg bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center text-[10px] font-black text-orange-600 dark:text-orange-400">
                          {i + 1}
                        </div>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {page}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                      No page activity recorded
                    </p>
                  )}
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-2">
                <div
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                    selectedLead.is_registered
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700"
                  )}
                >
                  Registered
                </div>
                <div
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                    selectedLead.is_trial
                      ? "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700"
                  )}
                >
                  Trial Used
                </div>
                <div
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                    selectedLead.is_pro
                      ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700"
                  )}
                >
                  PRO Access
                </div>
                <div
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                    selectedLead.verified
                      ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                      : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                  )}
                >
                  OTP Verified
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
