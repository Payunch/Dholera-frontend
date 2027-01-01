"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Map,
  FileText,
  Grid,
  Calculator,
  Phone,
  MessageCircle,
  LogOut,
  Trash2,
  Sparkles,
  Loader2,
  Save,
  Lock,
  Camera,
  UserPen,
  BellRing,
} from "lucide-react";
import { apiClient, API_BASE_URL } from "@/lib/api";
import { enableChromeWebPush, getNotificationPermission } from "@/lib/webPush";
import { useLanguage } from "@/providers/LanguageProvider";
import { DeleteAccountModal } from "@/features/account/DeleteAccountModal";
import { cn } from "@/lib/utils";

const INVESTMENT_GOALS = [
  "Capital Appreciation",
  "Residential Villa Plot",
  "Commercial / Rental",
  "Industrial / Logistics",
  "Portfolio Diversification",
];

const BUDGET_TIERS = [
  "Under ₹15 Lakhs",
  "₹15L – ₹35 Lakhs",
  "₹35L – ₹75 Lakhs",
  "₹75 Lakhs – ₹1.5 Cr",
  "₹1.5 Cr+",
];

const TP_ZONES = ["TP1", "TP2", "TP3", "TP4", "TP5", "TP6", "Activation Area"];

const HORIZONS = ["1–2 Years", "3–5 Years", "5–10 Years", "10+ Years"];

function parsePreferences(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function getInitials(name) {
  const parts = String(name || "IN").trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

export function InvestorDashboard({
  user,
  onboarding,
  onUserUpdated,
  onOnboardingUpdated,
  onLogout,
  onNotice,
  onError,
}) {
  const { lang, setLang, theme, toggleTheme } = useLanguage();

  const initialPrefs = parsePreferences(onboarding?.preferences || user?.investor_preferences);
  const [goal, setGoal] = useState(initialPrefs.goal || "Capital Appreciation");
  const [budgetRange, setBudgetRange] = useState(initialPrefs.budgetRange || "₹15L – ₹35 Lakhs");
  const [preferredTp, setPreferredTp] = useState(
    Array.isArray(initialPrefs.preferredTp) && initialPrefs.preferredTp.length > 0
      ? initialPrefs.preferredTp
      : ["TP2"]
  );
  const [horizon, setHorizon] = useState(initialPrefs.horizon || "3–5 Years");
  const [siteVisitInterest, setSiteVisitInterest] = useState(Boolean(initialPrefs.siteVisitInterest));
  const [preferredLanguage, setPreferredLanguage] = useState(
    initialPrefs.preferred_language || user?.preferred_language || lang || "en"
  );
  const [preferredTheme, setPreferredTheme] = useState(
    initialPrefs.preferred_theme || user?.preferred_theme || theme || "light"
  );

  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savingConsent, setSavingConsent] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [enablingPush, setEnablingPush] = useState(false);
  const [pushPerm, setPushPerm] = useState(() => getNotificationPermission());

  const resolvedAvatarUrl = (() => {
    const raw = user?.avatar_url;
    if (!raw) return null;
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
    if (raw.startsWith("/")) return `${API_BASE_URL.replace(/\/api\/?$/, "")}${raw}`;
    return raw;
  })();

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    onError("");
    onNotice("");
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await apiClient.post("/user-auth/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data?.user) {
        onUserUpdated(res.data.user);
      }
      onNotice("Profile picture updated.");
    } catch (err) {
      onError(err?.response?.data?.error || "Unable to upload profile picture.");
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    onError("");
    onNotice("");
    setSavingProfile(true);
    try {
      const res = await apiClient.put("/user-auth/profile", {
        name: profileName.trim(),
        email: profileEmail.trim(),
      });
      if (res.data?.user) {
        onUserUpdated({ ...user, ...res.data.user });
      }
      onNotice("Profile name & email updated.");
    } catch (err) {
      onError(err?.response?.data?.error || "Unable to update profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleEnableChromePush() {
    onError("");
    onNotice("");
    setEnablingPush(true);
    const res = await enableChromeWebPush();
    setEnablingPush(false);
    setPushPerm(getNotificationPermission());
    if (res.ok) {
      onNotice("Chrome push notifications enabled for 8:00 AM Dholera briefings.");
    } else {
      onError(res.message || "Could not enable Chrome notifications.");
    }
  }

  const dataConsent = user?.data_improvement_consent !== false;

  const checklist = onboarding?.checklist || {
    accountCreated: true,
    preferencesCompleted: Boolean(
      user?.onboarding_completed_at ||
        onboarding?.completedAt ||
        (initialPrefs.goal && initialPrefs.budgetRange)
    ),
    leadLinked: Boolean(user?.lead_id || user?.lead_token),
  };

  const completedSteps = [
    checklist.accountCreated !== false,
    Boolean(checklist.preferencesCompleted),
    Boolean(checklist.leadLinked),
  ].filter(Boolean).length;
  const progressPercent = Math.round((completedSteps / 3) * 100);

  const toggleTpZone = (tp) => {
    setPreferredTp((prev) => {
      if (prev.includes(tp)) {
        return prev.length > 1 ? prev.filter((item) => item !== tp) : prev;
      }
      return [...prev, tp];
    });
  };

  async function handleSaveOnboarding(e) {
    e.preventDefault();
    onError("");
    onNotice("");
    setSavingPrefs(true);
    try {
      const payload = {
        goal,
        budgetRange,
        preferredTp,
        horizon,
        siteVisitInterest,
        preferred_language: preferredLanguage,
        preferred_theme: preferredTheme,
      };
      const res = await apiClient.put("/user-auth/onboarding", payload);
      if (res.data?.user) {
        onUserUpdated(res.data.user);
      }
      if (res.data?.onboarding) {
        onOnboardingUpdated(res.data.onboarding);
      }
      if (preferredLanguage && preferredLanguage !== lang) {
        setLang(preferredLanguage);
      }
      if (preferredTheme && preferredTheme !== theme) {
        toggleTheme();
      }
      onNotice("Investment preferences saved and synced with your Dholera advisor profile.");
    } catch (err) {
      onError(err?.response?.data?.error || "Unable to save preferences right now.");
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleToggleConsent() {
    onError("");
    onNotice("");
    const nextValue = !dataConsent;
    setSavingConsent(true);
    try {
      const res = await apiClient.patch("/user-auth/consent", {
        data_improvement_consent: nextValue,
      });
      if (res.data?.user) {
        onUserUpdated(res.data.user);
      }
      onNotice(nextValue ? "DPDP optional personalization consent enabled." : "DPDP optional personalization consent withdrawn.");
    } catch (err) {
      onError(err?.response?.data?.error || "Failed to update consent preferences.");
    } finally {
      setSavingConsent(false);
    }
  }

  async function handleConfirmDelete() {
    onError("");
    onNotice("");
    setDeleting(true);
    try {
      await apiClient.delete("/user-auth/me");
      setDeleteModalOpen(false);
      onLogout("Your account and personal data have been permanently deleted.");
    } catch (err) {
      onError(err?.response?.data?.error || "Failed to delete account.");
    } finally {
      setDeleting(false);
    }
  }

  const toolkitItems = [
    {
      title: "TP1–TP6 GIS Maps",
      desc: "Inspect DSIRDA town planning boundaries & zoning.",
      href: "/tp-maps",
      icon: Map,
      accent: "bg-orange-50 dark:bg-orange-950/40 text-[#FF7A00]",
    },
    {
      title: "Protected PDF Vault",
      desc: "Download official Dholera gazette & DP reports.",
      href: "/pdf?trigger=true",
      icon: FileText,
      accent: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Verified Projects",
      desc: "Compare RERA-verified plotted developments.",
      href: "/projects",
      icon: Grid,
      accent: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Clearance Engine",
      desc: "Verify NA/NOC, 7/12 title & survey clearances.",
      href: "/clearance-engine",
      icon: Calculator,
      accent: "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400",
    },
  ];

  const advisorMsg = encodeURIComponent(
    `Hi Naresh, I am ${user?.name || "an investor"} (${user?.phone || ""}) from the Dholera Investor Portal. My target is ${goal} (${budgetRange}) in ${preferredTp.join(", ")}.`
  );

  return (
    <div className="space-y-8">
      {/* Top Investor Profile & Onboarding Progress Card */}
      <section className="rounded-[2rem] bg-gradient-to-br from-[#0B132B] via-slate-900 to-slate-950 p-6 sm:p-10 text-white border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#FF7A00]/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <label className="relative group cursor-pointer shrink-0" title="Change profile picture">
              <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-[#FF7A00] text-white text-xl sm:text-2xl font-black shadow-lg shadow-orange-600/30 overflow-hidden">
                {resolvedAvatarUrl ? (
                  <img
                    src={resolvedAvatarUrl}
                    alt={user?.name || "Investor"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(user?.name)
                )}
              </div>
              <span className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#FF7A00] border-2 border-[#FF7A00] shadow">
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploadingAvatar}
                onChange={handleAvatarChange}
              />
            </label>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  <ShieldCheck className="h-3 w-3" /> Verified Investor
                </span>
                {checklist.leadLinked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/20 border border-orange-500/30 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-orange-300">
                    <CheckCircle2 className="h-3 w-3" /> Advisor Desk Linked
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight truncate">
                {user?.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 font-medium truncate">
                {user?.email} &bull; +91 {user?.phone}
              </p>
            </div>
          </div>

          <div className="lg:w-72 rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider">
              <span className="text-slate-300">Onboarding Progress</span>
              <span className="text-[#FF7A00]">{progressPercent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FF7A00] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {checklist.preferencesCompleted
                ? "Your TP zone & budget profile is active."
                : "Save your TP zones & budget below to unlock personalized briefings."}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Profile & Onboarding Preferences */}
        <section className="lg:col-span-7 rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl space-y-6">
          {/* Edit Name, Email & Chrome Push */}
          <form onSubmit={handleSaveProfile} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserPen className="h-4 w-4 text-[#FF7A00]" />
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Profile Details &amp; Chrome Alerts
                </h3>
              </div>
              <button
                type="button"
                onClick={handleEnableChromePush}
                disabled={enablingPush}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-black uppercase tracking-wider transition",
                  pushPerm === "granted"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                    : "bg-[#FF7A00] text-white hover:bg-orange-600"
                )}
              >
                <BellRing className="h-3.5 w-3.5" />
                {enablingPush
                  ? "Enabling..."
                  : pushPerm === "granted"
                    ? "Chrome Alerts Active"
                    : "Enable Chrome Alerts"}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Full Name"
                required
                minLength={2}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
              />
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                placeholder="Email Address"
                required
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-xs font-black uppercase tracking-wider hover:opacity-90 disabled:opacity-60 transition"
              >
                {savingProfile ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save Name &amp; Email
              </button>
            </div>
          </form>

          <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#FF7A00]">
                <Sparkles className="h-3.5 w-3.5" /> Personalized Strategy
              </span>
              <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white mt-1">
                Onboarding &amp; Investment Preferences
              </h3>
            </div>
          </div>

          <form onSubmit={handleSaveOnboarding} className="space-y-6">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Primary Investment Goal
              </label>
              <div className="flex flex-wrap gap-2">
                {INVESTMENT_GOALS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setGoal(item)}
                    className={cn(
                      "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border",
                      goal === item
                        ? "bg-[#FF7A00] border-[#FF7A00] text-white shadow-sm"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-orange-400"
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                  Target Budget Tier
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
                >
                  {BUDGET_TIERS.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                  Investment Horizon
                </label>
                <select
                  value={horizon}
                  onChange={(e) => setHorizon(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
                >
                  {HORIZONS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Preferred Town Planning (TP) Zones
              </label>
              <div className="flex flex-wrap gap-2">
                {TP_ZONES.map((tp) => {
                  const selected = preferredTp.includes(tp);
                  return (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => toggleTpZone(tp)}
                      className={cn(
                        "rounded-xl px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all border",
                        selected
                          ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-orange-400"
                      )}
                    >
                      {tp}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                  Preferred Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="gu">ગુજરાતી (Gujarati)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                  Interface Theme
                </label>
                <select
                  value={preferredTheme}
                  onChange={(e) => setPreferredTheme(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
                >
                  <option value="light">Light Mode</option>
                  <option value="dark">Dark Mode</option>
                </select>
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 cursor-pointer">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Guided Site Visit Interest
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Request complimentary Ahmedabad–Dholera SIR site inspection cab scheduling.
                </p>
              </div>
              <input
                type="checkbox"
                checked={siteVisitInterest}
                onChange={(e) => setSiteVisitInterest(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]"
              />
            </label>

            <button
              type="submit"
              disabled={savingPrefs}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A00] hover:bg-orange-600 px-7 py-3.5 text-xs font-black uppercase tracking-widest text-white shadow-lg shadow-orange-600/20 disabled:opacity-50 transition-all"
            >
              {savingPrefs ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Investment Preferences
            </button>
          </form>
        </section>

        {/* Right: Investor Toolkit + DPDP Controls */}
        <div className="lg:col-span-5 space-y-8">
          {/* Investor Toolkit */}
          <section className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl space-y-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#FF7A00]">
                Quick Access
              </span>
              <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white mt-1">
                Investor Toolkit
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {toolkitItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-4 hover:border-[#FF7A00] transition-all group"
                >
                  <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", item.accent)}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white group-hover:text-[#FF7A00] transition-colors">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Direct Advisor Desk */}
            <div className="pt-2 grid grid-cols-2 gap-3">
              <a
                href={`https://wa.me/919265496846?text=${advisorMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 px-3 text-xs font-black uppercase tracking-wider text-white transition-all shadow-sm"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Desk
              </a>
              <a
                href="tel:+918200448270"
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 py-3 px-3 text-xs font-black uppercase tracking-wider text-white transition-all shadow-sm"
              >
                <Phone className="h-4 w-4" />
                Call Advisor
              </a>
            </div>
          </section>

          {/* DPDP Privacy & Account Controls */}
          <section className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl space-y-5">
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 text-[#FF7A00]" />
              <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
                DPDP Privacy &amp; Account Controls
              </h3>
            </div>

            <label className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 cursor-pointer">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Data Improvement Consent
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Withdraw or grant optional service personalization consent at any time.
                </p>
              </div>
              <input
                type="checkbox"
                checked={dataConsent}
                disabled={savingConsent}
                onChange={handleToggleConsent}
                className="mt-1 h-5 w-5 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onLogout("Signed out of Investor Portal.")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>

              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Account
              </button>
            </div>
          </section>
        </div>
      </div>

      <DeleteAccountModal
        isOpen={deleteModalOpen}
        loading={deleting}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
