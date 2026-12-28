"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  KeyRound,
  Mail,
  Phone,
  User,
  Lock,
  Loader2,
  ArrowRight,
  CheckCircle2,
  Map,
  FileText,
  Compass,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { getLeadAttributionPayload } from "@/lib/webAnalytics";
import { cn } from "@/lib/utils";

const sanitizeDigits = (value, maxLen) => String(value || "").replace(/\D/g, "").slice(0, maxLen);

export function InvestorAuthCard({ onAuthenticated, onNotice, onError }) {
  const [mode, setMode] = useState("login"); // 'login' | 'signup' | 'forgot'
  const [loading, setLoading] = useState(false);

  // Sign Up state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [dataConsent, setDataConsent] = useState(true);

  // Sign In state
  const [identifier, setIdentifier] = useState("");
  const [loginPin, setLoginPin] = useState("");

  // Forgot / Reset state
  const [resetEmail, setResetEmail] = useState("");
  const [resetStep, setResetStep] = useState("request"); // 'request' | 'confirm'
  const [resetOtp, setResetOtp] = useState("");
  const [resetPin, setResetPin] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    onError("");
    onNotice("");
    if (nextMode === "forgot") {
      setResetStep("request");
    }
  };

  async function handleSignup(e) {
    e.preventDefault();
    onError("");
    onNotice("");

    const cleanPhone = sanitizeDigits(phone, 10);
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,72}$/;

    if (!name.trim()) {
      onError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      onError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!strongPasswordRegex.test(password) || password !== password.trim()) {
      onError("Password must be 8–72 characters with uppercase, lowercase, number, and special character.");
      return;
    }
    if (!acceptedTerms || !acceptedPrivacy) {
      onError("Please accept both the Terms & Conditions and Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      const attribution = getLeadAttributionPayload("web_investor_portal");
      const res = await apiClient.post("/user-auth/signup", {
        name: name.trim(),
        email: email.trim(),
        phone: cleanPhone,
        password: password,
        acceptedTerms,
        acceptedPrivacy,
        accepted_terms: acceptedTerms,
        accepted_privacy: acceptedPrivacy,
        data_improvement_consent: dataConsent,
        source: "Web Investor Portal",
        ...attribution,
      });

      const data = res.data;
      onAuthenticated({
        token: data.token,
        user: data.user,
        notice: "Investor account created. Complete your investment preferences below.",
      });
    } catch (err) {
      const msg = err?.response?.data?.error || "Signup failed. Please check your details and try again.";
      onError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    onError("");
    onNotice("");

    if (!identifier.trim() || loginPin.length < 4 || loginPin.length > 72) {
      onError("Enter your registered email/mobile and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post("/user-auth/login", {
        identifier: identifier.trim(),
        password: loginPin,
      });
      const data = res.data;
      onAuthenticated({
        token: data.token,
        user: data.user,
        notice: "Welcome back to your Dholera Investor Portal.",
      });
    } catch (err) {
      const msg = err?.response?.data?.error || "Invalid credentials. Please verify and retry.";
      onError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestReset(e) {
    e.preventDefault();
    onError("");
    onNotice("");
    if (!resetEmail.trim()) {
      onError("Enter your registered email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post("/user-auth/forgot-password", {
        email: resetEmail.trim(),
      });
      onNotice(res.data?.message || "If that email is registered, a 6-digit reset code has been sent.");
      setResetStep("confirm");
    } catch (err) {
      onError(err?.response?.data?.error || "Unable to request reset code right now.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmReset(e) {
    e.preventDefault();
    onError("");
    onNotice("");

    const cleanOtp = sanitizeDigits(resetOtp, 6);
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,72}$/;

    if (!/^\d{6}$/.test(cleanOtp)) {
      onError("Enter the 6-digit verification code sent to your email.");
      return;
    }
    if (!strongPasswordRegex.test(resetPin) || resetPin !== resetPin.trim()) {
      onError("New password must be 8–72 characters with uppercase, lowercase, number, and special character.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post("/user-auth/reset-password", {
        email: resetEmail.trim(),
        otp: cleanOtp,
        password: resetPin,
      });
      const data = res.data;
      onAuthenticated({
        token: data.token,
        user: data.user,
        notice: "Password updated and signed in successfully.",
      });
    } catch (err) {
      onError(err?.response?.data?.error || "Invalid or expired reset code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Left Value Proposition Panel */}
      <div className="lg:col-span-5 rounded-[2rem] bg-gradient-to-br from-[#0B132B] via-slate-900 to-slate-950 p-8 sm:p-10 text-white border border-slate-800 shadow-2xl flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#FF7A00]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/15 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#FF7A00]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Dholera Investor Desk
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-tight">
              Your Personalized <span className="text-[#FF7A00]">Dholera SIR</span> Workspace
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Create your investor account to tailor TP1–TP6 scheme alerts, bookmark verified plots,
              access official DSIRDA gazette documents, and control your DPDP privacy settings.
            </p>
          </div>

          <ul className="space-y-4 pt-2">
            {[
              { icon: Compass, title: "Tailored TP1–TP6 Preferences", desc: "Receive plot & corridor matches aligned with your budget and horizon." },
              { icon: Map, title: "Instant Naksha & Clearance Access", desc: "Jump directly to Town Planning maps, RERA checks, and PDF gazettes." },
              { icon: FileText, title: "DPDP-Compliant Control", desc: "Manage analytics consent or delete your account anytime in one click." },
            ].map((item) => (
              <li key={item.title} className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#FF7A00] border border-white/10">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-white">{item.title}</p>
                  <p className="text-xs text-slate-400 leading-relaxed mt-0.5">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>Synced with Dholera App &amp; Advisory</span>
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
        </div>
      </div>

      {/* Right Auth Form Card */}
      <div className="lg:col-span-7 rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-xl">
        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 dark:bg-slate-950 p-1.5 border border-slate-200/70 dark:border-slate-800 mb-8">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-black uppercase tracking-wider transition-all",
              mode === "login"
                ? "bg-white dark:bg-slate-800 text-[#FF7A00] shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-black uppercase tracking-wider transition-all",
              mode === "signup"
                ? "bg-white dark:bg-slate-800 text-[#FF7A00] shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Create Account</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode("forgot")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-black uppercase tracking-wider transition-all",
              mode === "forgot"
                ? "bg-white dark:bg-slate-800 text-[#FF7A00] shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Reset PIN</span>
          </button>
        </div>

        {mode === "signup" && (
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rajesh Patel"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] focus:bg-white dark:focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  10-Digit Mobile
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(sanitizeDigits(e.target.value, 10))}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] focus:bg-white dark:focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] focus:bg-white dark:focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Password (8+ chars, A-Z, a-z, 0-9, symbol)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Strong password (8+ chars)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] focus:bg-white dark:focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <p className="font-black uppercase tracking-wider text-slate-900 dark:text-white">
                DPDP Data Protection Notice
              </p>
              <p className="leading-relaxed">
                We collect your name, email, and mobile number solely to secure your investor account,
                deliver requested Dholera SIR updates, and connect you with our advisory team. You may
                withdraw optional analytics consent or permanently delete your account at any time.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]"
                />
                <span>
                  I accept the{" "}
                  <Link href="/terms-and-conditions" className="text-[#FF7A00] underline font-bold">
                    Terms &amp; Conditions
                  </Link>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]"
                />
                <span>
                  I accept the{" "}
                  <Link href="/privacy-policy" className="text-[#FF7A00] underline font-bold">
                    Privacy Policy
                  </Link>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dataConsent}
                  onChange={(e) => setDataConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]"
                />
                <span>Allow optional service improvement &amp; tailored zone recommendations</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#FF7A00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-[0.18em] shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Create Investor Account <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Email or 10-Digit Mobile
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 9876543210"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] focus:bg-white dark:focus:bg-slate-900 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-xs font-bold text-[#FF7A00] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={4}
                  maxLength={72}
                  autoComplete="current-password"
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] focus:bg-white dark:focus:bg-slate-900 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#FF7A00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-[0.18em] shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Sign In to Portal <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
        )}

        {mode === "forgot" && (
          <div className="space-y-5">
            {resetStep === "request" ? (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Enter the email address associated with your Investor Portal account. We will send a
                  6-digit verification code to reset your password.
                </p>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Registered Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-xl bg-[#FF7A00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-[0.18em] shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Enter the 6-digit verification code sent to <strong>{resetEmail}</strong> and choose
                  your new strong password.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      6-Digit Email OTP
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      inputMode="numeric"
                      value={resetOtp}
                      onChange={(e) => setResetOtp(sanitizeDigits(e.target.value, 6))}
                      placeholder="123456"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      New Strong Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      value={resetPin}
                      onChange={(e) => setResetPin(e.target.value)}
                      placeholder="8+ chars (A-Z, a-z, 0-9, symbol)"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-[#FF7A00]"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setResetStep("request")}
                    className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    Change Email
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-12 rounded-xl bg-[#FF7A00] hover:bg-orange-600 px-6 text-white text-xs font-black uppercase tracking-[0.18em] shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm & Sign In"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
