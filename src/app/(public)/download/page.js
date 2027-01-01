import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  Sparkles,
  SquareArrowOutUpRight,
  FileDown,
} from "lucide-react";
import { siteConfig } from "@/config/site";

const apkVersion = process.env.NEXT_PUBLIC_APK_VERSION || "1.0.6+9";
const apkVersionedUrl = "https://api.dholeraplatform.com/downloads/dholera.apk";

const androidBuilds = [
  {
    arch: "ARM64 (64-bit)",
    badge: "Recommended",
    size: "35.0 MB",
    file: "/downloads/dholera-arm64-v8a.apk",
    note: "Best for modern Android phones (2018+).",
  },
  {
    arch: "ARMv7 (32-bit)",
    badge: "Lightweight",
    size: "30.6 MB",
    file: "/downloads/dholera-armeabi-v7a.apk",
    note: "For older or budget 32-bit Android devices.",
  },
  {
    arch: "x86_64",
    badge: "Emulator / Tablet",
    size: "36.7 MB",
    file: "/downloads/dholera-x86_64.apk",
    note: "For x86_64 Android tablets & emulators.",
  },
];

export const metadata = {
  title: "Download Dholera App | Android, iOS & Windows",
  description:
    "Download the Dholera Android split APKs (arm64-v8a, armeabi-v7a, x86_64) or install the Dholera app icon on iPhone (iOS) and Windows.",
  alternates: {
    canonical: `${siteConfig.url}/download`,
  },
};

const highlights = [
  "Daily admin updates",
  "Login required for private content",
  "Secure account and password flow",
  "Notifications and PDF access",
];

const steps = [
  {
    title: "Download",
    text: "Tap the APK button below and save the file to your device.",
  },
  {
    title: "Allow install",
    text: "If Android asks, allow installation from your browser or file manager.",
  },
  {
    title: "Open app",
    text: "Install the app and sign in to access the full Dholera experience.",
  },
];

export default function DownloadPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[radial-gradient(circle_at_top,_rgba(255,122,0,0.16),_transparent_34%),linear-gradient(180deg,#08101f_0%,#0b132b_36%,#f8fafc_36%,#f8fafc_100%)] dark:bg-[radial-gradient(circle_at_top,_rgba(255,122,0,0.16),_transparent_34%),linear-gradient(180deg,#08101f_0%,#0b132b_36%,#020617_36%,#020617_100%)] text-slate-900 dark:text-slate-100 transition-colors">
      <section className="relative overflow-hidden pb-16 pt-10 text-white">
        <div className="absolute inset-0 bg-[url('/images/futuristic_dholera.png')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/95 via-slate-950/70 to-slate-950/20" />
        <div className="relative z-10 container mx-auto px-4 md:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-wrap items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-orange-300">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2">
                <Sparkles className="h-3.5 w-3.5" />
                Download page
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
                7 Daily News • 30 Mins Early in App
              </span>
            </div>

            <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-6 min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-orange-300/90">
                  Dholera platform apk
                </p>
                <h1 className="max-w-3xl text-3xl font-black uppercase leading-[1.06] tracking-tight sm:text-5xl md:text-6xl break-words">
                  One clean page, one dedicated download page
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Download the Android app from a page that explains the basics clearly, keeps the homepage simple, and avoids confusing navigation.
                </p>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={apkVersionedUrl}
                    download
                    className="inline-flex h-14 items-center justify-center gap-3 rounded-2xl bg-[#FF7A00] px-6 text-xs font-black uppercase tracking-[0.2em] text-white shadow-[0_18px_40px_rgba(255,122,0,0.28)] transition-all hover:-translate-y-0.5 hover:bg-orange-600"
                  >
                    <Download className="h-4 w-4" />
                    Download APK
                  </a>
                  <Link
                    href="/"
                    className="inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-6 text-xs font-black uppercase tracking-[0.2em] text-white transition-all hover:border-orange-300/60 hover:bg-white/10"
                  >
                    Back to home
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="grid gap-4 pt-4 sm:grid-cols-3">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-300">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-black uppercase tracking-tight">Safe flow</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Simple download button, no extra steps.
                    </p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-300">
                      <Smartphone className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-black uppercase tracking-tight">Android ready</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Optimized for direct Android installation.
                    </p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-300">
                      <FileDown className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-black uppercase tracking-tight">Direct file</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Stored as a normal static file on the site.
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-8 top-10 hidden h-28 w-28 rounded-full bg-orange-500/25 blur-3xl lg:block" />
                <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
                  <div className="overflow-hidden rounded-[1.6rem] border border-white/10 bg-gradient-to-br from-[#111827] via-[#0f172a] to-[#1e293b] p-5">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">
                      <span>Dholera app</span>
                      <span>v{apkVersion}</span>
                    </div>

                    <div className="mt-5 flex items-center gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF7A00]/10 ring-1 ring-[#FF7A00]/20">
                        <Image src="/images/hp.png" alt="App logo" width={38} height={38} />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-300">
                          Basic details
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-100">
                          Updates, secure login, PDFs, and notifications.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3">
                      {highlights.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <a
                      href={apkVersionedUrl}
                      download
                      className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#FF7A00] px-5 text-xs font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-orange-600"
                    >
                      <Download className="h-4 w-4" />
                      Get APK now
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f8fafc] dark:bg-[#020617] pb-20 transition-colors">
        <div className="container mx-auto px-4 md:px-8">
          <div className="mx-auto max-w-6xl">
            {/* Platform Selector: Android / iPhone / Web */}
            <div className="mb-10 grid gap-6 lg:grid-cols-3">
              {/* 1. For Android */}
              <div className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-[0_12px_30px_rgba(15,23,42,0.06)] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
                      <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M17.523 15.341a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm-9.546 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM17.9 10.22l1.64-2.84a.375.375 0 1 0-.65-.375l-1.66 2.875A9.77 9.77 0 0 0 12 8.75c-1.89 0-3.65.53-5.23 1.13L5.11 7.005a.375.375 0 1 0-.65.375L6.1 10.22C3.48 11.67 1.75 14.37 1.5 17.5h21c-.25-3.13-1.98-5.83-4.6-7.28Z" />
                      </svg>
                      For Android
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      v{apkVersion}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight text-slate-950 dark:text-white">
                    Direct Split APKs
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Optimized per CPU architecture (~30–37 MB) for fast downloads.
                  </p>

                  <div className="mt-5 space-y-2.5">
                    {androidBuilds.map((build) => (
                      <a
                        key={build.arch}
                        href={build.file}
                        download
                        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-4 py-3 hover:border-[#FF7A00] transition-colors group"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-950 dark:text-white">
                              {build.arch}
                            </span>
                            <span className="rounded-full bg-[#FF7A00]/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#FF7A00]">
                              {build.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {build.note}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 shrink-0 text-xs font-black text-[#FF7A00] group-hover:translate-x-0.5 transition-transform">
                          {build.size}
                          <Download className="h-3.5 w-3.5" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. For iPhone / iOS */}
              <div className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-[0_12px_30px_rgba(15,23,42,0.06)] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/10 dark:bg-white/10 border border-slate-300 dark:border-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">
                      <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
                      </svg>
                      For iPhone (iOS)
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      Safari Web App
                    </span>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight text-slate-950 dark:text-white">
                    Install via Safari
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    No App Store download needed—pin Dholera Platform directly to your iPhone Home Screen.
                  </p>

                  <ol className="mt-5 space-y-2.5 text-xs text-slate-700 dark:text-slate-200">
                    <li className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 border border-slate-200/80 dark:border-slate-800">
                      <strong>1.</strong> Open <strong>dholeraplatform.com</strong> in Safari.
                    </li>
                    <li className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 border border-slate-200/80 dark:border-slate-800">
                      <strong>2.</strong> Tap the <strong>Share</strong> icon (square with arrow).
                    </li>
                    <li className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 border border-slate-200/80 dark:border-slate-800">
                      <strong>3.</strong> Tap <strong>Add to Home Screen</strong>.
                    </li>
                  </ol>
                </div>

                <Link
                  href="/projects/navagam-aero-vista"
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 dark:bg-white px-5 text-xs font-black uppercase tracking-[0.2em] text-white dark:text-slate-950 transition-colors hover:bg-slate-800 dark:hover:bg-slate-200"
                >
                  Open in Safari
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>

              {/* 3. For Windows */}
              <div className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-slate-950 text-white p-7 shadow-[0_12px_30px_rgba(15,23,42,0.12)] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-sky-500/15 border border-sky-400/30 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-sky-300">
                      <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 5.5 10.5 4.4v7.1H3V5.5Zm8.5-1.25L21 3v8.5h-9.5V4.25ZM3 12.5h7.5v7.1L3 18.5v-6Zm8.5 0H21V21l-9.5-1.35V12.5Z" />
                      </svg>
                      For Windows
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      Desktop App
                    </span>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight text-white">
                    Install on Windows
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Pin Dholera Platform to your Windows Desktop &amp; Start Menu as a standalone app using Edge or Chrome.
                  </p>

                  <ol className="mt-5 space-y-2.5 text-xs text-slate-200">
                    <li className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                      <strong>1.</strong> Open <strong>dholeraplatform.com</strong> in Edge or Chrome.
                    </li>
                    <li className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                      <strong>2.</strong> Click the <strong>Install App</strong> icon in the address bar.
                    </li>
                    <li className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                      <strong>3.</strong> Launch anytime from your <strong>Windows Start Menu</strong>.
                    </li>
                  </ol>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <Link
                    href="/projects/navagam-aero-vista"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A00] px-5 text-xs font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-orange-600"
                  >
                    Open &amp; Install on Windows
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/projects"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-xs font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-white/10"
                  >
                    Browse All Projects
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="rounded-[1.75rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-colors"
                >
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 dark:bg-orange-600 text-white">
                    <span className="text-sm font-black">{index + 1}</span>
                  </div>
                  <h2 className="text-xl font-black uppercase tracking-tight text-slate-950 dark:text-white">
                    {step.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-slate-950 p-8 text-white">
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-orange-300">
                  What users get
                </p>
                <h2 className="mt-3 text-3xl font-black uppercase tracking-tight sm:text-4xl">
                  Built for a simple first impression
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
                  The download page keeps the site attractive while still giving users the information they need before installing the app.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    "Daily content updates",
                    "Private content after login",
                    "Protected PDF access",
                    "Push notification support",
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-colors">
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#FF7A00]">
                  Need help?
                </p>
                <h2 className="mt-3 text-3xl font-black uppercase tracking-tight text-slate-950 dark:text-white">
                  Keep the site clean, keep the APK separate
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  If you want, the homepage can stay as the single entry point, and this page can handle the actual APK download.
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    href="/contact"
                    className="inline-flex h-12 items-center justify-center rounded-xl bg-slate-950 dark:bg-orange-600 px-5 text-xs font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-slate-800 dark:hover:bg-orange-500"
                  >
                    Contact team
                  </Link>
                  <Link
                    href="/projects"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 text-xs font-black uppercase tracking-[0.2em] text-slate-700 dark:text-slate-200 transition-colors hover:border-[#FF7A00] hover:text-[#FF7A00]"
                  >
                    Explore projects
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-5 text-center shadow-[0_12px_30px_rgba(15,23,42,0.05)] md:flex-row md:text-left transition-colors">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">
                  File path
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  The APK is served from{" "}
                  <span className="font-black text-slate-900 dark:text-white">/downloads/dholera-{apkVersion}.apk</span>
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-[#FF7A00] px-5 text-xs font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-orange-600"
              >
                Back to homepage
                <SquareArrowOutUpRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
