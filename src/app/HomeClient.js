"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Building,
  ArrowRight,
  AlertCircle,
  Calendar,
  Sparkles,
  Lock,
  Shield,
  Bell,
  FileText,
  Phone
} from "lucide-react";
import { cn } from "@/lib/utils";
import { projects } from "@/data/projects";
import { useLanguage } from "@/providers/LanguageProvider";
import { useLead } from "@/providers/LeadProvider";
import { apiClient } from "@/lib/api";
import { trackFormSubmission } from "@/lib/conversionTracking";
import { getLeadAttributionPayload } from "@/lib/webAnalytics";
import { useABTest } from "@/providers/AnalyticsProvider";
import { HomeBlogsList } from "@/components/home/HomeBlogsList";

export function HomeClient({ recentUpdates }) {
  const router = useRouter();
  const { t } = useLanguage();
  const { verifiedLead } = useLead();
  const { variant: heroCtaVariant, trackConversion: trackHeroCtaConversion } = useABTest("hero_cta_copy_v1", ["A", "B"]);
  const [dateWindow] = React.useState(() => {
    const now = Date.now();
    return {
      today: new Date(now).toISOString().split('T')[0],
      tomorrow: new Date(now + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      nextWeek: new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };
  });
  const { today, tomorrow, nextWeek } = dateWindow;

  // Site Visit Form State
  const [visitForm, setVisitForm] = React.useState(() => ({ name: null, phone: null, date: tomorrow }));
  const [visitError, setVisitError] = React.useState("");
  const resolvedVisitName = visitForm.name ?? verifiedLead?.name ?? "";
  const resolvedVisitPhone = visitForm.phone ?? verifiedLead?.phone ?? "";
  const [visitStatus, setVisitFormStatus] = React.useState("idle");
  const [hoveredGrid, setHoveredGrid] = React.useState(null);
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);

  const heroImages = [
    "/images/arialviewdholeraexpress.webp",
    "/images/airportVision.webp",
    "/images/expressHighway.webp",
    "/images/dholerasirGujrat.webp"
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
    setVisitForm({ ...visitForm, phone: val });
    if (visitStatus === 'error') {
      setVisitFormStatus('idle');
      setVisitError("");
    }
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!resolvedVisitName || !phoneRegex.test(resolvedVisitPhone)) {
      setVisitFormStatus("error");
      setVisitError(!resolvedVisitName ? "Please enter your full name." : "Please enter a valid 10-digit mobile number.");
      return;
    }

    // Date validation: must be within a week
    const selectedDate = new Date(visitForm.date);
    const maxDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    if (selectedDate > maxDate) {
      setVisitFormStatus("error");
      setVisitError("Please choose a date within the next 7 days.");
      return;
    }

    setVisitFormStatus("loading");

    try {
      const attribution = getLeadAttributionPayload("organic");
      await apiClient.post("/leads", {
        name: resolvedVisitName,
        phone: resolvedVisitPhone,
        date: visitForm.date,
        source: "Website Site Visit Request",
        ...attribution,
        notes: `Requested site visit for: ${visitForm.date}`
      });
      setVisitFormStatus("success");
      
      // Track conversion ONLY after confirmed backend persistence
      trackFormSubmission({
        name: resolvedVisitName,
        phone: resolvedVisitPhone,
        source: "home_page_site_visit",
        property_name: "Site Visit Request",
        investor_type: "Physical Visit Request",
      });
      trackHeroCtaConversion("home_site_visit_submit");

      const targetUrl = `/thank-you/home?name=${encodeURIComponent(resolvedVisitName)}&date=${encodeURIComponent(visitForm.date)}`;
      setVisitForm({ name: "", phone: "", date: tomorrow });
      router.push(targetUrl);
    } catch (err) {
      console.error("Site visit submission error:", err);
      setVisitFormStatus("error");
      setVisitError(
        err?.response?.data?.error ||
        "Unable to schedule right now. Please retry or call/WhatsApp +91 82004 48270 / +91 92654 96846."
      );
    }
  };

  return (
    <div className="flex flex-col bg-white dark:bg-slate-950 overflow-x-hidden w-full transition-colors">

      {/* 1.1 HERO SECTION - REFACTORED FOR PROPER SIZING */}
      <section className="relative w-full min-h-[70vh] md:min-h-[85vh] lg:min-h-[95vh] bg-white dark:bg-slate-950 flex items-center justify-center overflow-hidden border-b border-slate-800">
        {/* Animated Hero Carousel with HIGH-RES IMAGES */}
        <div className="absolute inset-0 z-0">
          {heroImages.map((img, idx) => (
            <div
              key={idx}
              className={cn(
                "absolute inset-0 transition-opacity duration-[2000ms] ease-in-out will-change-opacity",
                currentImageIndex === idx ? "opacity-100 dark:opacity-60" : "opacity-0"
              )}
            >
              <Image
                src={img}
                alt={`Dholera SIR Infrastructure ${idx + 1}`}
                fill
                priority={idx === 0}
                className="object-cover object-center transform scale-110 motion-safe:animate-[pulse_10s_infinite] will-change-transform"
                sizes="100vw"
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-white/5 dark:bg-slate-950/50 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/40 dark:from-[#0B132B] dark:via-transparent dark:to-[#0B132B]/80 pointer-events-none" />

          {/* Subtle Dholera Vector Overlay */}
          <div className="absolute inset-0 bg-[url('/logo.png')] bg-no-repeat bg-center opacity-5 grayscale invert scale-[1.5] md:scale-[2] pointer-events-none" />

          {/* Interactive Grid on top - Fluid Sizing */}
          <div className="absolute inset-0 grid grid-cols-6 sm:grid-cols-12 lg:grid-cols-20 grid-rows-12 gap-px opacity-10">
            {Array.from({ length: 240 }).map((_, i) => (
              <div
                key={i}
                onMouseEnter={() => setHoveredGrid(i)}
                onMouseLeave={() => setHoveredGrid(null)}
                className={cn(
                  "w-full h-full border border-slate-700/50 transition-all duration-500",
                  hoveredGrid === i ? "bg-[#FF7A00] shadow-[0_0_20px_#FF7A00] opacity-80" : "bg-transparent"
                )}
              />
            ))}
          </div>
        </div>

        <div className="container relative z-10 px-4 md:px-8 mx-auto py-10 md:py-16 lg:py-20 flex justify-center">
          <div className="max-w-4xl w-full glass-panel p-6 sm:p-8 md:p-10 lg:p-14 xl:p-16 rounded-[2rem] md:rounded-[2.5rem] shadow-heavy relative overflow-hidden">
            {/* Background Image for the Content Box */}
            <div className="absolute inset-0 z-0 opacity-45 dark:opacity-40 pointer-events-none">
              <Image
                src="/images/futuristic_dholera.png"
                alt="Dholera Future Vision"
                fill
                className="object-cover object-right-center"
                sizes="(max-width: 768px) 100vw, 800px"
              />
            </div>
            <div className="absolute inset-0 z-0 bg-gradient-to-r from-white/95 via-white/80 to-white/35 dark:from-slate-950/95 dark:via-slate-950/80 dark:to-slate-950/40 pointer-events-none" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-3 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 sm:px-5 py-2 sm:py-2.5 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-[#FF7A00] mb-6 sm:mb-8 animate-fade-in">
                <div className="relative h-5 w-5 sm:h-6 sm:w-6 shrink-0">
                  <Image
                    src="/images/hp.png"
                    alt={t('verified_data')}
                    fill
                    sizes="24px"
                    className="object-contain"
                  />
                </div>
                <span className="hidden sm:inline font-black">{t('verified_data')}</span>
                <span className="sm:hidden font-black">{t('verified_data')}</span>
              </div>

              <h1 className="font-display text-[1.913rem] sm:text-[2.6rem] md:text-[3.2rem] lg:text-[3.8rem] xl:text-[4.463rem] font-black tracking-normal text-slate-950 dark:text-white uppercase leading-[1.08] sm:leading-[1.05] mb-6 sm:mb-8 max-w-3xl">
                {t('hero_title')}
              </h1>

              <p className="max-w-2xl text-[0.95rem] sm:text-[1.05rem] md:text-[1.15rem] lg:text-[1.275rem] font-bold text-slate-800 dark:text-slate-100 leading-relaxed mb-8 sm:mb-12">
                {t('hero_desc')}
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("openLeadModal"))}
                  className="group flex h-14 w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-[#FF7A00] hover:bg-orange-600 px-7 text-xs font-black uppercase tracking-widest text-white transition-all shadow-xl shadow-orange-600/20 active:scale-95"
                >
                  <span>
                    {heroCtaVariant === "B"
                      ? "Get Free TP1–TP6 Price Map"
                      : (t('talk_to_owner') || "Consult Land Advisor")}
                  </span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
                <a
                  href="tel:+918200448270"
                  className="flex h-14 w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 px-6 text-xs font-black uppercase tracking-widest text-white transition-all shadow-xl active:scale-95"
                >
                  <Phone className="h-4 w-4 fill-current" />
                  <span>Call: +91 82004 48270</span>
                </a>
                <a
                  href="https://wa.me/919265496846"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-14 w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-6 text-xs font-black uppercase tracking-widest text-white transition-all shadow-xl shadow-emerald-600/20 active:scale-95"
                >
                  <span>WhatsApp: +91 92654 96846</span>
                </a>
                <Link
                  href="/projects"
                  className="flex h-14 w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 border border-slate-700/60 dark:bg-slate-800 dark:text-white dark:border-slate-600 px-7 text-xs font-black uppercase tracking-widest transition-all active:scale-95"
                >
                  {t('view_projects')}
                </Link>
              </div>

              <div className="flex items-center gap-3 pt-10">
                <div className="h-8 w-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">{t('trusted_by')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Blogs Section */}
      <HomeBlogsList updates={recentUpdates} />

      {/* 1.2 TRUST BANNER */}
      <section className="bg-white dark:bg-slate-950 py-16 border-b border-slate-100 dark:border-slate-800 overflow-hidden transition-colors">
        <div className="container mx-auto px-4 md:px-8">
          <div className="mb-12 text-center space-y-3 max-w-3xl mx-auto">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white uppercase leading-tight">
              {t('institutional_anchors_title')}
            </h2>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              {t('institutional_anchors_desc')}
            </p>
          </div>

          <div className="relative overflow-hidden group bg-white dark:bg-slate-950 w-full">
            <div className="flex w-max animate-marquee items-center py-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="flex gap-16 md:gap-32 pr-16 md:pr-32 items-center shrink-0">
                  {[
                    { logo: "/images/tata.png", name: "Tata Electronics" },
                    { logo: "/images/larsen-toubro.png", name: "L&T Infrastructure" },
                    { logo: "/images/torrent.png", name: "Torrent Power" },
                    { logo: "/images/renew.png", name: "ReNew Power" },
                    { logo: "/images/tata.png", name: "Tata Electronics" },
                    { logo: "/images/larsen-toubro.png", name: "L&T Infrastructure" },
                    { logo: "/images/torrent.png", name: "Torrent Power" },
                    { logo: "/images/renew.png", name: "ReNew Power" },
                    { logo: "/images/tata.png", name: "Tata Electronics" },
                    { logo: "/images/larsen-toubro.png", name: "L&T Infrastructure" },
                    { logo: "/images/torrent.png", name: "Torrent Power" },
                    { logo: "/images/renew.png", name: "ReNew Power" }
                  ].map((giant, idx) => (
                    <div key={`${i}-${idx}`} className="relative h-20 w-48 sm:h-24 sm:w-56 md:h-24 md:w-64 lg:h-28 lg:w-72 xl:h-32 xl:w-80 flex-shrink-0 opacity-100 transition-all duration-500 hover:scale-110 dark:bg-slate-900/60 dark:p-3 dark:rounded-2xl dark:border dark:border-slate-800/80">
                      <Image
                        src={giant.logo}
                        alt={`${giant.name} logo`}
                        fill
                        sizes="(max-width: 768px) 200px, 320px"
                        className="object-contain dark:brightness-125"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <div className="absolute -bottom-8 inset-x-0 text-center text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        {giant.name}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Gradient Overlays for smooth edges */}
            <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white dark:from-slate-950 to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white dark:from-slate-950 to-transparent z-10 pointer-events-none" />
          </div>
        </div>
      </section>


      {/* 1.25 FEATURED PROJECTS SECTION */}
      <section className="py-16 md:py-20 lg:py-24 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 transition-colors">
        <div className="container mx-auto px-4 md:px-8">

          <div className="mb-12 md:mb-16 text-center space-y-4 max-w-3xl mx-auto">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FF7A00]">
              {t('verified_portfolio_title')}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-slate-900 dark:text-white md:text-5xl uppercase leading-tight">
              {t('featured_developments')}
            </h2>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed">
              {t('explore_verified_desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto mb-16">
            {projects.slice(0, 3).map((project, pIdx) => {
              const projectDesc = t(project.descKey);
              return (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className={cn(
                    "group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl hover:border-[#FF7A00] hover:-translate-y-2 transition-all duration-500 flex flex-col justify-between",
                    pIdx === 2 && "md:col-span-2 lg:col-span-1 md:max-w-md md:mx-auto md:w-full lg:max-w-none"
                  )}
                >
                  <div>
                    {/* Project Image */}
                    <div className="relative h-56 w-full bg-white dark:bg-slate-800 overflow-hidden">
                      <Image
                        src={project.image}
                        alt={project.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/0 transition-colors duration-500" />

                      {/* Category Badge */}
                      <span className="absolute top-5 left-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-lg z-10 transition-transform group-hover:scale-110">
                        {project.category}
                      </span>

                      {project.reraApproved && (
                        <span className="absolute top-5 right-5 bg-green-500 text-slate-900 dark:text-white text-[8px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-lg z-10 transition-transform group-hover:scale-110">
                          RERA VERIFIED
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-8 space-y-5">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#FF7A00]">
                        <div className="h-1.5 w-1.5 rounded-full bg-[#FF7A00] animate-pulse" />
                        <MapPin className="h-3.5 w-3.5" />
                        {project.location.split(",")[0]}
                      </div>

                      <h3 className="font-display text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white group-hover:text-[#FF7A00] transition-colors duration-300">
                        {project.name}
                      </h3>

                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 leading-none">
                        {t(project.taglineKey)}
                      </p>

                      <p className="text-sm font-medium text-slate-500 dark:text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 opacity-80 group-hover:opacity-100 transition-opacity">
                        {projectDesc}
                      </p>
                    </div>
                  </div>

                  {/* Actions (Visual Button) */}
                  <div className="p-8 pt-0">
                    <div className="btn-action-surface">
                      {t('get_access')}
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-2" />
                    </div>
                  </div>

                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/projects" className="px-8 py-4 bg-[#FF7A00] text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-orange-600 transition-all shadow-md flex items-center gap-2">
              {t('nav_projects')} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/tp-maps" className="px-8 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:border-[#FF7A00] hover:text-[#FF7A00] transition-all shadow-sm flex items-center gap-2">
              {t('nav_tp_maps')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* 1.3 FREE SITE VISIT & LUXURY STAY SECTION */}
      <section id="site-visit" className="bg-white dark:bg-slate-950 py-16 md:py-24 lg:py-32 relative overflow-hidden transition-colors">
        <div className="container mx-auto px-4 md:px-8 relative z-10 flex justify-center">
          <div className="bg-white dark:bg-[#0B132B] rounded-[2rem] p-6 sm:p-8 md:p-10 lg:p-14 shadow-2xl w-full max-w-5xl grid lg:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-center border border-slate-200 dark:border-slate-800 relative overflow-hidden dark:bg-slate-900">

            {/* Background Image Overlay */}
            <div className="absolute inset-0 z-0 opacity-60 pointer-events-none">
              <Image
                src="/images/ng1.png"
                alt="Dholera Aerial Vision"
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />

            </div>

            <div className="space-y-8 relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.3em] text-[#FF7A00]">
                {t('exclusive_offer')}
              </div>
              <h2 className="font-display text-4xl font-black text-slate-900 dark:text-white md:text-5xl uppercase leading-[1.1]">
                {t('talk_to_owner_title')}
              </h2>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed tracking-wide">
                {t('talk_to_owner_desc')}
              </p>
              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-orange-50 dark:bg-slate-800 border border-orange-200/50 dark:border-slate-700 flex items-center justify-center text-[#FF7A00]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300">{t('pickup_service')}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-orange-50 dark:bg-slate-800 border border-orange-200/50 dark:border-slate-700 flex items-center justify-center text-[#FF7A00]">
                    <Building className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300">{t('premium_stay')}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-orange-50 dark:bg-slate-800 border border-orange-200/50 dark:border-slate-700 flex items-center justify-center text-[#FF7A00]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300">{t('title_review')}</span>
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-[1.5rem] p-8 md:p-10 shadow-heavy relative overflow-hidden z-10 hover:shadow-[0_20px_50px_rgba(245,158,11,0.15)] transition-shadow duration-500">
              {visitStatus === 'error' && (
                <div className="mb-8 flex flex-col gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-[10px] font-bold text-red-400 uppercase tracking-widest leading-relaxed">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{t('transmission_failed')}</span>
                  </div>
                  <p className="text-[9px] text-red-500/80 pl-8">
                    {visitError || t('err_generic')}
                  </p>
                </div>
              )}
              {visitStatus === 'success' ? (
                <div className="text-center py-12 space-y-6 animate-in zoom-in-95 duration-300">
                  <div className="h-20 w-20 bg-green-500/20 text-[#10B981] rounded-full flex items-center justify-center mx-auto mb-6 border border-[#10B981]/30">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase">{t('request_received')}</h3>
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase leading-relaxed max-w-[240px] mx-auto">
                    {t('call_back_msg')}
                  </p>
                  <button
                    onClick={() => setVisitFormStatus('idle')}
                    className="text-[10px] font-black uppercase tracking-widest text-[#FF7A00] hover:text-orange-400 pt-4"
                  >
                    {t('book_another')}
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase mb-6 text-center">{t('priority_conn')}</h3>
                  <form className="space-y-4" onSubmit={handleVisitSubmit}>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">{t('full_name')}</label>
                      <input
                        type="text"
                        placeholder={t('full_name')}
                        required
                        value={resolvedVisitName}
                        onChange={(e) => setVisitForm({ ...visitForm, name: e.target.value })}
                        className="w-full px-5 py-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-widest placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">{t('mobile_number')}</label>
                      <input
                        type="tel"
                        placeholder="10-DIGIT MOBILE"
                        required
                        pattern="[0-9]{10}"
                        maxLength={10}
                        value={resolvedVisitPhone}
                        onChange={handlePhoneChange}
                        className={`w-full px-5 py-4 rounded-xl bg-white dark:bg-slate-950 border ${resolvedVisitPhone.length > 0 && resolvedVisitPhone.length < 10 ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'} text-xs font-bold uppercase tracking-widest placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] transition-all`}
                      />
                      {resolvedVisitPhone.length > 0 && resolvedVisitPhone.length < 10 && (
                        <p className="text-[9px] font-bold text-red-500 uppercase tracking-widest ml-1 animate-pulse">
                          {t('phone_too_short') || "MUST BE 10 DIGITS"}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1 flex justify-between">
                        <span>{t('deployment_date')}</span>
                        <span className="text-orange-500/50">{t('date_limit_msg')}</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={visitForm.date}
                        min={today}
                        max={nextWeek}
                        onChange={(e) => setVisitForm({ ...visitForm, date: e.target.value })}
                        className="w-full px-5 py-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white outline-none focus:border-[#FF7A00] transition-all"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={visitStatus === 'loading' || resolvedVisitPhone.length !== 10}
                      className="w-full h-14 mt-4 rounded-xl bg-[#FF7A00] text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-orange-600 disabled:bg-slate-700 disabled:text-slate-400 transition-all shadow-xl shadow-orange-600/10 flex items-center justify-center active:scale-95"
                    >
                      {visitStatus === 'loading' ? (
                        <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        t('establish_conn')
                      )}
                    </button>
                    <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 pt-1">
                      Protected by TLS/SSL &bull; Zero spam &bull;{" "}
                      <Link href="/privacy-policy" className="underline hover:text-[#FF7A00]">
                        Privacy Policy
                      </Link>
                    </p>
                  </form>
                </>
              )}
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}

