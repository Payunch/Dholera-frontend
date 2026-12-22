"use client";

import * as React from "react";
import Link from "next/link";
import { ShieldAlert, Lock, User, KeyRound, Loader2, ChevronRight, ArrowLeft } from "lucide-react";
import { apiClient } from "@/lib/api";
import { fetchCsrfToken, clearCsrfCache } from "@/utils/csrf";

const parseAuthError = (err) => {
  const responseData =
    typeof err === "object" && err !== null && "response" in err
      ? err.response?.data
      : undefined;

  return {
    message: responseData?.error || "Access handshake failed. Verify credentials and network integrity.",
    mfaRequired: Boolean(responseData?.mfaRequired),
  };
};

export default function AdminLoginPage() {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [mfaCode, setMfaCode] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [mfaEnabled, setMfaEnabled] = React.useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const csrf = await fetchCsrfToken();

      await apiClient.post(
        "/auth/login",
        { username, password, mfaCode },
        {
          headers: csrf ? { "X-CSRF-Token": csrf } : {},
        }
      );

      clearCsrfCache();
      window.location.href = "/admin/leads";
    } catch (err) {
      console.error("[Login] Authentication exception:", err);
      clearCsrfCache();
      const { message, mfaRequired } = parseAuthError(err);
      setMfaEnabled(mfaRequired);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 p-4 overflow-hidden text-slate-100">
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-600 blur-[140px]" />
      </div>

      <div className="relative z-10 w-full max-w-[440px] space-y-8 rounded-[2rem] border border-slate-800 bg-slate-900/95 p-8 sm:p-10 backdrop-blur-2xl shadow-2xl">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-600 shadow-[0_0_30px_rgba(234,88,12,0.4)] text-white">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black uppercase tracking-tighter text-white">
              Admin <span className="text-orange-500">Operations</span>
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Master Control Terminal v4.0
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-bold text-red-300 uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ADMIN USERNAME"
                className="w-full rounded-2xl border-2 border-slate-800 bg-slate-950/70 py-4 pl-12 pr-4 text-sm font-black tracking-wider text-white outline-none transition-all focus:border-orange-600"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                placeholder="ADMIN PASSWORD"
                className="w-full rounded-2xl border-2 border-slate-800 bg-slate-950/70 py-4 pl-12 pr-4 text-sm font-black tracking-wider text-white outline-none transition-all focus:border-orange-600"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {mfaEnabled && (
              <div className="relative animate-in fade-in slide-in-from-top-2 duration-300">
                <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-orange-500" />
                <input
                  type="text"
                  placeholder="MFA CODE"
                  className="w-full rounded-2xl border-2 border-orange-500/30 bg-orange-500/10 py-4 pl-12 pr-4 text-sm font-black tracking-widest text-orange-400 outline-none transition-all focus:border-orange-500"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  required
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-600 py-4 text-xs font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-orange-500 shadow-lg shadow-orange-600/25 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                Sign In to Terminal
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-orange-400 transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Portal
          </Link>
          <span>Authorized Personnel Only</span>
        </div>
      </div>
    </div>
  );
}
