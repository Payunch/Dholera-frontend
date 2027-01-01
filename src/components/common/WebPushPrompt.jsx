"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing, X, Sparkles, CheckCircle2 } from "lucide-react";
import {
  enableChromeWebPush,
  getNotificationPermission,
  isWebPushSupported,
  subscribeForegroundWebPush,
} from "@/lib/webPush";

const DISMISS_KEY = "dholera_web_push_dismissed_at";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export default function WebPushPrompt() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [liveToast, setLiveToast] = useState(null);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    async function init() {
      const supported = await isWebPushSupported();
      if (!supported || !active) return;

      const perm = getNotificationPermission();
      if (perm === "granted") {
        unsubscribe = await subscribeForegroundWebPush((payload) => {
          const title =
            payload?.notification?.title || payload?.data?.title || "Dholera Briefing";
          const body = payload?.notification?.body || "New Dholera SIR update published.";
          const slug = payload?.data?.slug || "";
          setLiveToast({
            title,
            body,
            href: slug ? `/blogs/${slug}` : "/blogs",
          });
        });
        return;
      }

      if (perm === "default") {
        const lastDismissed = Number(localStorage.getItem(DISMISS_KEY) || 0);
        if (Date.now() - lastDismissed > DISMISS_TTL_MS) {
          const timer = setTimeout(() => {
            if (active) setVisible(true);
          }, 3500);
          return () => clearTimeout(timer);
        }
      }
    }

    init();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  function handleDismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  }

  async function handleEnable() {
    setLoading(true);
    setStatusMsg("");
    const res = await enableChromeWebPush();
    setLoading(false);
    if (res.ok) {
      setStatusMsg("Chrome alerts enabled! You'll get 8:00 AM Dholera briefings.");
      setTimeout(() => setVisible(false), 2200);
    } else {
      setStatusMsg(res.message || "Could not enable notifications.");
    }
  }

  return (
    <>
      {liveToast && (
        <div className="fixed top-20 right-4 z-50 max-w-sm rounded-2xl border border-orange-200 dark:border-orange-900/60 bg-white dark:bg-slate-900 p-4 shadow-2xl">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00] text-white">
              <BellRing className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-[#FF7A00]">
                Live Dholera Alert
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                {liveToast.title}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {liveToast.body}
              </p>
              <Link
                href={liveToast.href}
                onClick={() => setLiveToast(null)}
                className="inline-block pt-1 text-xs font-black text-[#FF7A00] hover:underline"
              >
                Read Briefing &rarr;
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              aria-label="Close alert"
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {visible && (
        <div className="fixed bottom-5 right-4 sm:right-6 z-40 max-w-sm w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xl">
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss notification prompt"
            className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-3 pr-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF7A00] to-orange-600 text-white shadow-md shadow-orange-600/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#FF7A00]">
                8:00 AM Dholera Briefings
              </p>
              <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                Get Verified Plot &amp; Airport Alerts in Chrome
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Receive daily 8 AM briefings, TP1–TP6 rate updates, and NA plot drops instantly.
              </p>
            </div>
          </div>

          {statusMsg && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FF7A00]" />
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleEnable}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF7A00] px-3.5 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-orange-600 disabled:opacity-60 transition"
            >
              <BellRing className="h-3.5 w-3.5" />
              {loading ? "Enabling..." : "Allow Chrome Alerts"}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Later
            </button>
          </div>
        </div>
      )}
    </>
  );
}
