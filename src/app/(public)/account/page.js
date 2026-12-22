"use client";

import { useState, useEffect } from "react";
import { Loader2, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { apiClient, getStoredUserToken, setStoredUserToken } from "@/lib/api";
import { InvestorAuthCard } from "@/features/account/InvestorAuthCard";
import { InvestorDashboard } from "@/features/account/InvestorDashboard";

export default function AccountPrivacyPage() {
  const [user, setUser] = useState(null);
  const [onboarding, setOnboarding] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      const saved = getStoredUserToken();
      if (!saved) {
        if (!cancelled) setInitializing(false);
        return;
      }

      try {
        const meRes = await apiClient.get("/user-auth/me", {
          headers: { Authorization: `Bearer ${saved}` },
        });
        if (cancelled) return;

        setUser(meRes.data?.user || null);

        // Fetch onboarding state cleanly (fallback silently if endpoint is older)
        try {
          const onbRes = await apiClient.get("/user-auth/onboarding", {
            headers: { Authorization: `Bearer ${saved}` },
          });
          if (!cancelled && onbRes.data?.onboarding) {
            setOnboarding(onbRes.data.onboarding);
            if (onbRes.data.user) setUser(onbRes.data.user);
          }
        } catch {
          // Optional endpoint fallback
        }
      } catch (err) {
        if (cancelled) return;
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          setStoredUserToken("");
          setUser(null);
        }
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }

    loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAuthenticated({ token: newToken, user: newUser, notice }) {
    setStoredUserToken(newToken);
    setError("");
    setMessage(notice || "Signed in.");

    let resolvedUser = newUser;
    let resolvedOnboarding = null;

    try {
      const onbRes = await apiClient.get("/user-auth/onboarding", {
        headers: { Authorization: `Bearer ${newToken}` },
      });
      if (onbRes.data?.onboarding) {
        resolvedOnboarding = onbRes.data.onboarding;
      }
      if (onbRes.data?.user) {
        resolvedUser = onbRes.data.user;
      }
    } catch {
      // Optional endpoint fallback
    }

    setOnboarding(resolvedOnboarding);
    setUser(resolvedUser);
  }

  function handleLogout(noticeText = "Signed out.") {
    setStoredUserToken("");
    setUser(null);
    setOnboarding(null);
    setError("");
    setMessage(noticeText);
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 sm:py-16 transition-colors">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#FF7A00]">
              <ShieldCheck className="h-4 w-4" />
              Dholera Smart City &bull; Investor Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              My Investor Account &amp; Privacy
            </h1>
          </div>
        </header>

        {message && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3.5 text-sm font-semibold text-emerald-800 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3.5 text-sm font-semibold text-red-800 dark:text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {initializing ? (
          <div className="flex flex-col items-center justify-center rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-24 gap-3 shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-[#FF7A00]" />
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">
              Loading Investor Workspace...
            </p>
          </div>
        ) : user ? (
          <InvestorDashboard
            key={user.id}
            user={user}
            onboarding={onboarding}
            onUserUpdated={setUser}
            onOnboardingUpdated={setOnboarding}
            onLogout={handleLogout}
            onNotice={setMessage}
            onError={setError}
          />
        ) : (
          <InvestorAuthCard
            onAuthenticated={handleAuthenticated}
            onNotice={setMessage}
            onError={setError}
          />
        )}
      </div>
    </div>
  );
}
