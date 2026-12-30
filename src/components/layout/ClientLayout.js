"use client";

import { useEffect } from "react";
import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { captureTrafficAttribution } from "@/lib/webAnalytics";
import { Footer } from "@/components/layout/Footer";
import { ClientProviders } from "@/providers/ClientProviders";
import { VisitorTracker } from "@/components/common/VisitorTracker";
import ConsentBanner from "@/components/consent/ConsentBanner";
import { LanguageGate } from "@/components/i18n/LanguageGate";
import { FloatingActions } from "@/components/layout/FloatingActions";
import LeadCaptureModal from "@/components/common/LeadCaptureModal";

function UtmTracker() {
  const searchParams = useSearchParams();
  useEffect(() => {
    if (typeof window !== "undefined") {
      const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"];
      for (const key of keys) {
        const val = searchParams?.get(key);
        if (val) {
          try { sessionStorage.setItem(`dholera_${key}`, val); } catch {}
        }
      }
      captureTrafficAttribution();
    }
  }, [searchParams]);
  return null;
}

export default function ClientLayout({
 children,
}) {
 const pathname = usePathname();

  // Enforce strict route-based role separation so ambient admin cookies never hide public UI
  const isAdminPath = pathname?.startsWith('/admin');
  const isLandingPath = pathname === '/landing' || pathname?.startsWith('/landing/');
  const isNavagamProjectPath = pathname === '/navagam_project';
  const isBlogDetailPath = /^\/(?:(?:hi|gu)\/)?blogs\/(?!dholera-sir-ultimate-investment-destination-2026(?:\/)?$)[^/]+\/?$/.test(pathname || '');

 useEffect(() => {
  import("bootstrap/dist/js/bootstrap.bundle.min.js");

  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
  for (const registration of registrations) {
  registration.unregister();
  }
  });
  }
  }, []);

 // Return isolated layout strictly for /admin routes
 if (isAdminPath) {
 return (
 <ClientProviders>
 <div className="min-h-screen bg-slate-950 text-slate-100">
 {children}
 </div>
 </ClientProviders>
 );
 }

 // Return full layout for Public (hide distracting top navbar on /landing)
 return (
 <ClientProviders>
 <div className="flex min-h-screen flex-col">
 {!isLandingPath && (
 <React.Suspense fallback={<div className="h-20 bg-slate-950/80" />}>
 <Navbar />
 </React.Suspense>
 )}
 <main className="flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-0">
 {children}
 </main>
 <Footer />
 </div>
 <React.Suspense fallback={null}>
 <VisitorTracker />
 </React.Suspense>
 <React.Suspense fallback={null}>
 <UtmTracker />
 </React.Suspense>
 <ConsentBanner />
 <LanguageGate />
 <FloatingActions hidePdfAction={isNavagamProjectPath} hideMobileBar={isBlogDetailPath} />
 {!isLandingPath && <LeadCaptureModal />}
 </ClientProviders>
 );
}
