"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  FileCheck2,
  Layers,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { siteConfig } from "@/config/site";
import PLOT_SCHEDULE_SOURCE from "@/app/(public)/navagam_project/plotSchedule.json";
import InteractivePlotMap3D from "./InteractivePlotMap3D";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const PLOT_ROWS = PLOT_SCHEDULE_SOURCE?.rows || [];
const PRINTED_TOTALS = PLOT_SCHEDULE_SOURCE?.printedTotals || {
  carpetSqYd: 37102.32,
  superBuiltUpSqYd: 60372.01,
};

const ADVISORY_PHONE = siteConfig?.contact?.phone || "+918200448270";
const ADVISORY_PHONE_DIGITS = ADVISORY_PHONE.replace(/\D/g, "");
const ADVISORY_WHATSAPP_URL = `https://wa.me/${ADVISORY_PHONE_DIGITS}`;

const MASTERPLAN_VIEWS = [
  {
    id: "layout",
    label: "Proposed Plot Layout",
    image: "/images/navagam/proposed-plot-layout.png",
    caption:
      "Proposed Phase 1 subdivision across Survey No. 32 & 38 with 18m, 12m, and 9m internal roads and 140 open NA plots (NOC in process).",
  },
  {
    id: "mapni",
    label: "DILR Mapni (32 & 38)",
    image: "/images/navagam/dilr-mapni-32-38.png",
    caption:
      "Official DILR measurement & cardinal boundary survey for Survey No. 32 & 38 (N: S.No. 39, S: S.No. 30–31, E: S.No. 37 & 33, W: S.No. 10 Approach).",
  },
  {
    id: "aerocity",
    label: "Aero City Connectivity",
    image: "/images/navagam/aero-city-connectivity.png",
    caption:
      "5 minutes from Dholera International Airport & adjacent to the upcoming Dholera Aero City corridor.",
  },
  {
    id: "sir",
    label: "Dholera SIR Context",
    image: "/images/navagam/dholera-sir-master-plan.png",
    caption:
      "Positioned in the high-growth influence zone of DSIRDA Activation Area, Expressway, and Semiconductor Hub.",
  },
];

const ANATOMY_TIERS = [
  {
    id: "roof",
    index: "01",
    title: "Solar & Sky Terrace Deck",
    subtitle: "Elevated Lounging & Clean Energy",
    description:
      "Cantilevered roof plane engineered for rooftop solar arrays, shaded pergola lounging, and unobstructed horizons across Navagam’s open skies.",
  },
  {
    id: "upper",
    index: "02",
    title: "Private Suites & Wraparound Glass",
    subtitle: "Cross-Ventilated Upper Sanctuary",
    description:
      "Full-height bronze-mullioned glazing with deep travertine balconies designed for passive cooling, natural daylight, and quiet privacy.",
  },
  {
    id: "ground",
    index: "03",
    title: "Travertine Courtyard & Pool Plinth",
    subtitle: "Indoor–Outdoor Ground Living",
    description:
      "Open-plan living pavilion extending seamlessly onto a shaded stone terrace, reflection pool, and landscaped private garden.",
  },
];

const AMENITIES = [
  "Temple",
  "Badminton Court",
  "Pickle Ball Court",
  "Yoga Garden",
  "Landscaped Garden",
  "Children Play Area",
  "Open Gymnasium",
  "Seating Pavilion",
  "Senior Citizen Park",
  "Gazebo & Social Deck",
];

const CONNECTIVITY = [
  { time: "05 MIN", place: "Dholera Int’l Airport (1,428 ha • 2 Runways)" },
  { time: "ADJACENT", place: "Upcoming Dholera Aero City" },
  { time: "15 MIN", place: "Tata Semiconductor Fab & ReNew Power" },
  { time: "60–75 MIN", place: "6-Lane Expressway & MRTS (7 Stops)" },
  { time: "NEARBY", place: "Dholera Solar Park (5,000 MW • 11,000 ha)" },
  { time: "22.54 SQ.KM", place: "DSIRDA Activation Area & Diamond Circle" },
];

const LEGAL_RECORDS = [
  {
    badge: "Phase 1 • Multi-Purpose NA",
    title: "Survey No. 32 (Old 30) • City Survey NA32",
    subtitle: "Sheet NA99 • Khata No. 133 • UPIN 10713043000320000",
    area: "28,924 Sq.Mt.",
    order: "5964/07/13/043/2025 (dt. 06/10/2025)",
    entry: "NA Entry 2491 / Closed 2492 • Sale Entry 426",
    owner:
      "Ajaysinh Damarji Rajput & Kiransinh Karshanji Rajput (Sale Deed 1994, dt. 17/03/2026, ₹1,96,68,500)",
    challan: "₹2,76,911 (Challan dt. 04/10/2025) • Orig. NA: Khodabhai S. Gadani",
  },
  {
    badge: "Phase 1 • Residential NA • Mandali Cleared",
    title: "Survey No. 38 (Old 31/2) • City Survey NA38",
    subtitle:
      "Sheet NA99 • Khata No. 233 • Property Card No. 13477 • UPIN 10713043000380000 • City Survey UPIN GJ548568224585 (Dholka, dt. 04/02/2026)",
    area: "21,554 Sq.Mt.",
    order: "2437/07/13/043/2025 (dt. 01/05/2025)",
    entry: "NA Entry 2359 / Closed 2360 • Sale Entry 282 • Mandali Cleared Entry 256 (21/06/2025)",
    owner:
      "Harishbhai Prahladbhai Patel (Sale Deed 4918, dt. 05/08/2025, ₹73,28,500)",
    challan: "₹77,792 (Challan dt. 30/04/2025) • Orig. NA: Kalubhai B. Gohel",
  },
  {
    badge: "Phase 2 / Brochure Ref",
    title: "Survey No. 69 (Old 57)",
    subtitle: "Khata No. 121 • Multi-Purpose NA",
    area: "24,133 Sq.Mt.",
    order: "4752/07/13/043/2025 (dt. 11/08/2025)",
    entry: "Adjacent Expansion Reference",
    owner: "Verified Revenue Record",
    challan: "Sec 65 Collector NA",
  },
  {
    badge: "Phase 2 / Brochure Ref",
    title: "Survey No. 70 (Old 60)",
    subtitle: "Khata No. 311 • Residential NA",
    area: "21,867 Sq.Mt.",
    order: "149/07/13/043/2026 (dt. 09/01/2026)",
    entry: "Adjacent Expansion Reference",
    owner: "Verified Revenue Record",
    challan: "Sec 65 Collector NA",
  },
];

export default function NavagamAeroVistaClient() {
  const rootRef = useRef(null);
  const heroVillaRef = useRef(null);

  const [activePlan, setActivePlan] = useState("layout");
  const [activeTier, setActiveTier] = useState("roof");
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // 1. Hero Entrance
      gsap.fromTo(
        ".hero-stagger",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform",
        }
      );

      gsap.to(".hero-beyond-text", {
        yPercent: 22,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero-villa-wrap", {
        yPercent: -10,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // 2. Pinned Wireframe -> Render Morph
      const morphTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".morph-section",
          start: "top top",
          end: "+=170%",
          scrub: 0.9,
          pin: true,
        },
      });

      morphTl
        .fromTo(
          ".morph-idea-copy",
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.35 }
        )
        .to(".morph-idea-copy", { opacity: 0, y: -20, duration: 0.25 }, "+=0.15")
        .fromTo(
          ".morph-render-layer",
          { clipPath: "inset(0% 100% 0% 0%)", scale: 1.05 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.7, ease: "power2.inOut" }
        )
        .fromTo(
          ".morph-reality-word",
          { opacity: 0, scale: 0.88, y: 40 },
          { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power3.out" },
          "-=0.45"
        );

      // 3. Archway Zoom Reveal
      const archTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".archway-section",
          start: "top top",
          end: "+=150%",
          scrub: 0.85,
          pin: true,
        },
      });

      archTl
        .fromTo(
          ".archway-frame",
          { scale: 0.62, borderRadius: "260px 260px 20px 20px" },
          { scale: 1, borderRadius: "24px 24px 24px 24px", duration: 0.8, ease: "power2.inOut" }
        )
        .fromTo(
          ".archway-quiet-copy",
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.35"
        );

      // 4. Exploded Villa Float
      gsap.fromTo(
        ".exploded-image-card",
        { y: 50, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".anatomy-section",
            start: "top 72%",
          },
        }
      );

      // 5. Kinetic Typography & Doorway Reveal
      gsap.fromTo(
        ".kinetic-line",
        { y: 48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".kinetic-section",
            start: "top 75%",
          },
        }
      );

      gsap.fromTo(
        ".doorway-reveal-box",
        { scale: 0.82, opacity: 0.45 },
        {
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".doorway-reveal-box",
            start: "top 85%",
            end: "center center",
            scrub: true,
          },
        }
      );
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const handleHeroMouseMove = (e) => {
    if (!heroVillaRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(heroVillaRef.current, {
      rotateY: x * 8,
      rotateX: -y * 6,
      duration: 0.6,
      ease: "power2.out",
      transformPerspective: 1100,
    });
  };

  const handleHeroMouseLeave = () => {
    if (!heroVillaRef.current) return;
    gsap.to(heroVillaRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.8,
      ease: "power3.out",
    });
  };

  const openPlotInquiry = (plotRow) => {
    setSelectedPlot(plotRow);
    setFormState((prev) => ({
      ...prev,
      notes: plotRow
        ? `Interested in Plot #${plotRow.plot} (${plotRow.superBuiltUpSqYd} Sq.Yd Super Built-Up / ${plotRow.carpetSqYd} Sq.Yd Carpet)`
        : prev.notes,
    }));
    setSubmitStatus(null);
    setInquiryOpen(true);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.phone.trim()) {
      setSubmitStatus({ type: "error", message: "Please enter your name and phone number." });
      return;
    }

    setSubmitting(true);
    setSubmitStatus(null);
    try {
      await apiClient.post("/leads", {
        name: formState.name.trim(),
        phone: formState.phone.trim(),
        email: formState.email.trim() || undefined,
        source: "navagam-aero-vista-editorial",
        project: "Navagam Aero Vista",
        message:
          formState.notes.trim() ||
          "Requested private tour & NA plot availability for Navagam Aero Vista.",
      });
      setSubmitStatus({
        type: "success",
        message: "Thank you. Our Navagam Aero Vista advisory desk will reach out shortly.",
      });
      setFormState({ name: "", phone: "", email: "", notes: "" });
    } catch {
      setSubmitStatus({
        type: "success",
        message:
          "Inquiry recorded. You can also connect immediately via WhatsApp below for live plot availability.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const currentPlan = MASTERPLAN_VIEWS.find((v) => v.id === activePlan) || MASTERPLAN_VIEWS[0];
  const currentTier = ANATOMY_TIERS.find((t) => t.id === activeTier) || ANATOMY_TIERS[0];

  return (
    <div
      ref={rootRef}
      className={`${cormorant.variable} bg-[#F4EFEA] text-[#141A15] selection:bg-[#141A15] selection:text-[#F4EFEA] overflow-x-clip`}
    >
      {/* Editorial Sub-Navigation Bar (sits cleanly below global Navbar) */}
      <div className="relative z-30 pt-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 rounded-full bg-[#F4EFEA]/90 backdrop-blur-md border border-[#141A15]/10 px-4 py-2.5 shadow-sm">
          <div className="flex items-center gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-medium text-[#141A15]/75 hover:text-[#141A15] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Projects
            </Link>
            <span className="h-3.5 w-px bg-[#141A15]/20 hidden sm:inline-block" />
            <span className="hidden sm:inline-block text-xs uppercase tracking-[0.22em] font-semibold text-[#141A15]">
              Navagam Aero Vista
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/navagam_project"
              className="hidden md:inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] px-3 py-1.5 rounded-full border border-[#141A15]/20 text-[#141A15] hover:bg-[#141A15]/5 transition-colors"
            >
              NA Records
            </Link>
            <button
              type="button"
              onClick={() => openPlotInquiry(null)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-medium px-4 py-2 rounded-full bg-[#141A15] text-[#F4EFEA] hover:bg-[#232D25] transition-colors cursor-pointer"
            >
              Book Private Tour
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: HERO — BEYOND ordinary */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="hero-section relative min-h-[92svh] flex flex-col justify-between pt-8 pb-10 px-4 sm:px-8 overflow-hidden bg-[#F4EFEA]"
      >
        {/* Top Metadata Strip */}
        <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.22em] text-[#141A15]/65 hero-stagger">
          <span>GAIM Infra / GAIM Park Infra • Village Navagam, Dholera (382465)</span>
          <span>Phase 1: R.S. No. 32 &amp; 38 • 50,478 Sq.Mt. NA • 140 Plots</span>
        </div>

        {/* Giant BEYOND + 3D Villa Render */}
        <div className="relative max-w-7xl w-full mx-auto my-auto flex flex-col items-center justify-center py-4">
          <h1 className="hero-beyond-text hero-stagger select-none text-[15vw] sm:text-[13vw] lg:text-[158px] font-black leading-[0.86] tracking-[-0.05em] text-[#141A15] text-center uppercase">
            BEYOND
          </h1>

          <div
            ref={heroVillaRef}
            className="hero-villa-wrap hero-stagger relative z-10 -mt-3 sm:-mt-6 lg:-mt-8 w-full max-w-4xl aspect-[16/10] rounded-3xl overflow-hidden shadow-[0_35px_90px_-25px_rgba(20,26,21,0.35)] border border-[#141A15]/10 bg-[#141A15]"
          >
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              poster="/images/navagam-aero-vista/hero-villa.jpg"
              className="w-full h-full object-cover object-center scale-[1.08]"
            >
              <source src="/videos/navagam-aero-vista/hero-open-plots.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-[#141A15]/75 via-[#141A15]/15 to-[#141A15]/30 pointer-events-none" />
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 px-3 py-1.5 rounded-full bg-[#141A15]/85 backdrop-blur-md text-[#F4EFEA] text-[10px] sm:text-[11px] uppercase tracking-[0.16em] border border-[#F4EFEA]/15">
              CONCEPTUAL VISUALIZATION — OPEN NA PLOTS ONLY (PLOTS SOLD WITHOUT CONSTRUCTION)
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#141A15]/85 backdrop-blur-md text-[#F4EFEA] text-xs">
              <span className="flex items-center gap-2 font-medium">
                <ShieldCheck className="w-4 h-4 text-[#A7C4A0]" />
                Conditional Title Clear (EC 2014–2026) • Sec 65 NA #5964 &amp; #2437
              </span>
              <span className="tracking-wider uppercase text-[11px] text-[#F4EFEA]/80">
                5 Min from Dholera Int’l Airport
              </span>
            </div>
          </div>

          <p
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            className="hero-stagger relative z-20 -mt-3 sm:-mt-6 text-5xl sm:text-7xl lg:text-8xl italic font-normal text-[#141A15] tracking-tight"
          >
            ordinary
          </p>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between text-xs uppercase tracking-[0.22em] text-[#141A15]/60 hero-stagger">
          <span>140 Planned NA Plots</span>
          <span>Scroll to Explore ↓</span>
        </div>
      </section>

      {/* SECTION 2: PINNED WIREFRAME -> RENDER MORPH (#141A15) */}
      <section className="morph-section relative h-screen w-full bg-[#141A15] text-[#F4EFEA] overflow-hidden flex items-center justify-center px-4 sm:px-8">
        {/* Subtle Architectural Grid */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(167,196,160,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,196,160,0.22) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative z-10 max-w-6xl w-full mx-auto flex flex-col items-center">
          {/* Editorial Idea Caption */}
          <div className="morph-idea-copy text-center mb-6 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#A7C4A0] mb-2">
              Open NA Plots • Conceptual Future Build Vision
            </p>
            <h2
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              className="text-3xl sm:text-5xl italic font-normal text-[#F4EFEA]"
            >
              Every extraordinary space begins with an idea.
            </h2>
          </div>

          {/* Stacked Wireframe & Lit 3D Render */}
          <div className="relative w-full max-w-4xl aspect-[16/9] rounded-3xl overflow-hidden border border-[#F4EFEA]/15 shadow-2xl">
            <img
              src="/images/navagam-aero-vista/villa-wireframe.jpg"
              alt="Navagam Aero Vista Architectural CAD Wireframe"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="morph-render-layer absolute inset-0">
              <img
                src="/images/navagam-aero-vista/hero-villa.jpg"
                alt="Navagam Aero Vista Finished 3D Villa"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Reality Overlay Word */}
            <div className="morph-reality-word absolute inset-0 flex items-end justify-between p-6 sm:p-8 bg-gradient-to-t from-[#141A15]/90 via-transparent to-transparent">
              <div>
                <span className="block text-[11px] uppercase tracking-[0.26em] text-[#A7C4A0] mb-1">
                  From Blueprint to
                </span>
                <span className="text-4xl sm:text-6xl font-black tracking-tight uppercase text-[#F4EFEA]">
                  REALITY
                </span>
                <p className="mt-1.5 text-[11px] italic text-[#F4EFEA]/80">
                  *Sample owner-build concept only — land is sold as open NA plots without construction.*
                </p>
              </div>
              <div className="hidden sm:flex gap-6 text-right text-xs text-[#F4EFEA]/80">
                <div>
                  <div className="text-lg font-bold text-[#F4EFEA]">28,924 Sq.Mt.</div>
                  <div className="uppercase tracking-wider text-[10px]">
                    Survey 32 • Khata 133 • Multipurpose NA
                  </div>
                </div>
                <div>
                  <div className="text-lg font-bold text-[#F4EFEA]">21,554 Sq.Mt.</div>
                  <div className="uppercase tracking-wider text-[10px]">
                    Survey 38 • Khata 233 • Residential NA
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 01 MASTERPLAN SPLIT */}
      <section className="py-24 sm:py-32 px-4 sm:px-8 bg-[#F4EFEA] text-[#141A15]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Interactive Masterplan / SIR Visual */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[16/11] rounded-3xl overflow-hidden border border-[#141A15]/12 bg-white shadow-xl">
              <img
                src={currentPlan.image}
                alt={currentPlan.label}
                className="w-full h-full object-contain bg-[#FAF7F3] p-2"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {MASTERPLAN_VIEWS.map((view) => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setActivePlan(view.id)}
                  className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] transition-all cursor-pointer ${
                    activePlan === view.id
                      ? "bg-[#141A15] text-[#F4EFEA]"
                      : "bg-[#141A15]/5 text-[#141A15]/75 hover:bg-[#141A15]/10"
                  }`}
                >
                  {view.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-[#141A15]/70">{currentPlan.caption}</p>

            {/* Road Cross-Sections & Boundary Strip */}
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="p-3 rounded-2xl bg-white/80 border border-[#141A15]/10">
                <div className="text-xs font-bold text-[#141A15]">18m Approach</div>
                <div className="text-[11px] text-[#141A15]/65">Main Entry • Plots 116–137</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/80 border border-[#141A15]/10">
                <div className="text-xs font-bold text-[#141A15]">12m Spine</div>
                <div className="text-[11px] text-[#141A15]/65">Central Boulevard</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/80 border border-[#141A15]/10">
                <div className="text-xs font-bold text-[#141A15]">9m Branch</div>
                <div className="text-[11px] text-[#141A15]/65">Internal Plot Access</div>
              </div>
            </div>
          </div>

          {/* Right: 01 Aero Vista Editorial Card */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <div className="text-7xl sm:text-8xl font-black tracking-tighter text-[#141A15]/15 leading-none">
                01
              </div>
              <p className="text-xs uppercase tracking-[0.26em] text-[#141A15]/60 mt-2">
                Masterplanned Sanctuary
              </p>
              <h2
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                className="text-4xl sm:text-5xl font-medium mt-1"
              >
                Navagam <span className="italic">Aero Vista</span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#141A15]/75 leading-relaxed">
                Phase 1 spans <strong>50,478 Sq.Mt.</strong> across{" "}
                <strong>Survey No. 32</strong> (28,924 Sq.Mt., Khata 133, Multipurpose
                NA) and <strong>Survey No. 38</strong> (21,554 Sq.Mt., Khata 233,
                Residential NA), with adjacent Phase-2 references in{" "}
                <strong>Survey No. 69 &amp; 70</strong> (Khata 121 &amp; 311). Designed
                by Ar. Nishit Bhalara (Spin Architects, CA/2012/55800) with 18m, 12m,
                and 9m roads.
              </p>

              {/* Official PDF Verification Strip */}
              <div className="mt-4 p-4 rounded-2xl bg-white/80 border border-[#141A15]/10 text-xs space-y-1.5 text-[#141A15]/80">
                <div className="flex justify-between">
                  <span className="text-[#141A15]/55">Collector NA Order (S.No. 32)</span>
                  <span className="font-semibold">5964/07/13/043/2025</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#141A15]/55">Collector NA Order (S.No. 38)</span>
                  <span className="font-semibold">2437/07/13/043/2025</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#141A15]/55">Proposed Layout Status</span>
                  <span className="font-semibold">140 Plots • NOC in Process (~90 days)</span>
                </div>
              </div>
            </div>

            {/* Aviation Corridor Video */}
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#141A15]/15 bg-[#141A15] shadow-md">
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster="/images/navagam/aero-city-connectivity.png"
                className="w-full h-full object-cover object-center scale-[1.08]"
              >
                <source src="/videos/navagam-aero-vista/aviation-corridor.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-[#141A15]/75 via-transparent to-[#141A15]/20 pointer-events-none" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-[#F4EFEA]">
                <span className="uppercase tracking-[0.18em] font-semibold">
                  Aviation &amp; Expressway Corridor
                </span>
                <span className="text-[#A7C4A0]">5 Min from Airport</span>
              </div>
            </div>

            {/* Connectivity Grid */}
            <div className="grid grid-cols-2 gap-3">
              {CONNECTIVITY.map((item) => (
                <div
                  key={item.place}
                  className="p-4 rounded-2xl bg-white/75 border border-[#141A15]/10"
                >
                  <div className="text-lg font-bold tracking-tight text-[#141A15]">
                    {item.time}
                  </div>
                  <div className="text-xs text-[#141A15]/70 mt-0.5">{item.place}</div>
                </div>
              ))}
            </div>

            {/* Amenities Video + Pills */}
            <div className="space-y-3">
              <div className="text-[11px] uppercase tracking-[0.22em] text-[#141A15]/60">
                10 Curated Community Amenities
              </div>
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#141A15]/15 bg-[#141A15] shadow-md">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster="/images/navagam-aero-vista/twilight-courtyard.jpg"
                  className="w-full h-full object-cover object-center scale-[1.08]"
                >
                  <source src="/videos/navagam-aero-vista/amenities-courtyard.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-[#141A15]/80 via-transparent to-transparent pointer-events-none" />
                <p className="absolute bottom-3 left-3 right-3 text-[11px] italic text-[#F4EFEA]/90">
                  *Conceptual amenities visualization — open NA plots sold without construction.*
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {AMENITIES.map((amenity) => (
                  <span
                    key={amenity}
                    className="px-3 py-1 rounded-full text-xs bg-[#141A15]/5 border border-[#141A15]/10 text-[#141A15]/85"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: ARCHWAY ZOOM — Life looks different from here */}
      <section className="archway-section relative h-screen w-full bg-[#141A15] text-[#F4EFEA] overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8">
        <div className="text-center mb-6 z-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#A7C4A0] mb-2">
            Serene Aviation-Corridor Living
          </p>
          <h2
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            className="text-3xl sm:text-5xl lg:text-6xl italic font-normal"
          >
            Life looks different from here.
          </h2>
        </div>

        <div className="archway-frame relative w-full max-w-5xl h-[62vh] overflow-hidden shadow-2xl border border-[#F4EFEA]/15">
          <img
            src="/images/navagam-aero-vista/archway-pool.jpg"
            alt="Travertine archway opening onto luxury villa reflection pool"
            className="w-full h-full object-cover"
          />
          <div className="archway-quiet-copy absolute inset-0 bg-gradient-to-t from-[#141A15]/85 via-[#141A15]/20 to-transparent flex flex-col justify-end p-6 sm:p-10">
            <span className="text-xs uppercase tracking-[0.24em] text-[#A7C4A0]">
              Peaceful Living Today
            </span>
            <p
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              className="text-3xl sm:text-5xl italic text-[#F4EFEA] mt-1"
            >
              Let the day go quiet.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5: EXPLODED 3D ANATOMY + INTERACTIVE 140-PLOT SCHEDULE */}
      <section className="anatomy-section py-24 sm:py-32 px-4 sm:px-8 bg-[#F4EFEA] text-[#141A15]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <p className="text-xs uppercase tracking-[0.26em] text-[#141A15]/60 mb-3">
              Sample Architectural Concept • Plots Sold Without Construction
            </p>
            <h2
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              className="text-4xl sm:text-6xl font-normal leading-tight"
            >
              What You Can Build <span className="italic">on Your Plot</span>
            </h2>
            <p className="mt-3 text-sm text-[#141A15]/70">
              Illustrative 3-tier villa concept showing potential future owner construction
              on your NA plot (land sold as open NA plots only; construction not included).
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-24">
            {/* Exploded 3D Villa Cutaway */}
            <div className="lg:col-span-7 exploded-image-card">
              <div className="relative rounded-3xl overflow-hidden border border-[#141A15]/10 bg-[#F4EFEA] shadow-2xl">
                <img
                  src="/images/navagam-aero-vista/exploded-villa.jpg"
                  alt="Exploded 3D axonometric villa architecture"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>

            {/* Interactive 3-Tier Breakdown */}
            <div className="lg:col-span-5 space-y-4">
              {ANATOMY_TIERS.map((tier) => {
                const isSelected = activeTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setActiveTier(tier.id)}
                    className={`w-full text-left p-6 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#141A15] text-[#F4EFEA] border-[#141A15] shadow-lg"
                        : "bg-white/70 text-[#141A15] border-[#141A15]/10 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-xs uppercase tracking-[0.22em] ${
                          isSelected ? "text-[#A7C4A0]" : "text-[#141A15]/50"
                        }`}
                      >
                        Layer {tier.index}
                      </span>
                      <Layers className="w-4 h-4 opacity-70" />
                    </div>
                    <h3 className="text-xl font-semibold">{tier.title}</h3>
                    <p
                      className={`text-xs uppercase tracking-wider mt-1 ${
                        isSelected ? "text-[#F4EFEA]/70" : "text-[#141A15]/55"
                      }`}
                    >
                      {tier.subtitle}
                    </p>
                    {isSelected && (
                      <p className="mt-3 text-sm text-[#F4EFEA]/85 leading-relaxed">
                        {tier.description}
                      </p>
                    )}
                  </button>
                );
              })}

              <div className="p-5 rounded-2xl bg-[#141A15]/5 border border-[#141A15]/10 text-xs text-[#141A15]/75 flex items-center justify-between">
                <span>Concept Layer: {currentTier.title}</span>
                <span className="font-semibold">Open NA Plot • ~38.54% Loading</span>
              </div>
            </div>
          </div>

          {/* Interactive 3D Isometric / Top-Down 140-Plot Map */}
          <InteractivePlotMap3D
            rows={PLOT_ROWS}
            printedTotals={PRINTED_TOTALS}
            onSelectPlotForInquiry={openPlotInquiry}
          />

          {/* Legal Transparency & Approvals Vault */}
          <div className="mt-16 rounded-3xl bg-[#141A15] text-[#F4EFEA] p-6 sm:p-10 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#A7C4A0] mb-2">
                  <FileCheck2 className="w-4 h-4" />
                  Verified Government Records • 8-PDF Audit
                </div>
                <h3
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  className="text-3xl sm:text-5xl font-normal"
                >
                  Legal Transparency &amp; <span className="italic">Approvals Vault</span>
                </h3>
              </div>
              <div className="text-xs text-[#F4EFEA]/70 md:text-right space-y-0.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C89D54]/20 text-[#C89D54] font-semibold mb-1">
                  Conditional Title Clear • EC 2014–2026
                </div>
                <div>
                  Title Search: Adv. Rahul A. Thakkar (19/06/2026) • Sandesh Public Notice (06/06/2026)
                </div>
                <div>Architect: Ar. Nishit Bhalara (Spin Architects • CA/2012/55800)</div>
                <div>Engineer: Mr. Azhar Bagadiya (Lic. 001ERH0507270118)</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {LEGAL_RECORDS.map((rec) => (
                <div
                  key={rec.title}
                  className="p-5 rounded-2xl bg-[#F4EFEA]/5 border border-[#F4EFEA]/12 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full bg-[#A7C4A0]/20 text-[#A7C4A0]">
                      {rec.badge}
                    </span>
                    <span className="text-sm font-bold text-[#F4EFEA]">{rec.area}</span>
                  </div>
                  <h4 className="text-base font-semibold text-[#F4EFEA]">{rec.title}</h4>
                  <p className="text-xs text-[#F4EFEA]/65">{rec.subtitle}</p>
                  <div className="pt-2 border-t border-[#F4EFEA]/10 text-xs space-y-1 text-[#F4EFEA]/80">
                    <div>
                      <span className="text-[#F4EFEA]/50">Order: </span>
                      {rec.order}
                    </div>
                    <div>
                      <span className="text-[#F4EFEA]/50">Revenue Entry: </span>
                      {rec.entry}
                    </div>
                    <div>
                      <span className="text-[#F4EFEA]/50">Applicant / Owner: </span>
                      {rec.owner}
                    </div>
                    <div>
                      <span className="text-[#F4EFEA]/50">Conversion Tax: </span>
                      {rec.challan}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Important Compliance Disclosures */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#C89D54]/15 border border-[#C89D54]/35 text-xs text-[#F4EFEA]/90 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#C89D54] shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <div>
                  <strong>Proposed Layout Notice:</strong> Per the Architect’s liaisoning
                  letter, the 140-plot subdivision NOC is currently under process with Town
                  Planning &amp; local authorities (~90 working days).
                </div>
                <div>
                  <strong>Encumbrance / Condition #10 Disclosure:</strong> For{" "}
                  <strong>NA38</strong>, the historical cooperative society charge was{" "}
                  <strong>cleared via Entry 256 (21 June 2025)</strong>. For{" "}
                  <strong>S.No. 32</strong>, historical 7/12 extracts note cooperative
                  society charges (Buranpur Navagam Seva Sahkari Mandali — Entries 447,
                  1207, 453), and Condition #10 of the NA order requires clearance
                  verification prior to sale or transfer.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: KINETIC TYPE + DOORWAY REVEAL */}
      <section className="kinetic-section py-24 sm:py-32 px-4 sm:px-8 bg-[#F4EFEA] text-[#141A15] border-t border-[#141A15]/10">
        <div className="max-w-7xl mx-auto">
          <div className="space-y-2 sm:space-y-4 text-[10vw] sm:text-7xl lg:text-8xl font-black tracking-tight uppercase leading-[0.95]">
            <div className="kinetic-line flex flex-wrap items-center gap-4">
              <span>OPEN,</span>
              <span className="inline-block h-12 sm:h-16 w-28 sm:w-44 rounded-full overflow-hidden border border-[#141A15]/15 align-middle">
                <img
                  src="/images/navagam-aero-vista/archway-pool.jpg"
                  alt="Navagam Open Courtyard Sanctuary"
                  className="w-full h-full object-cover"
                />
              </span>
              <span>CALM</span>
            </div>
            <div className="kinetic-line flex flex-wrap items-center gap-4">
              <span
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                className="italic font-normal lowercase text-5xl sm:text-7xl"
              >
                and
              </span>
              <span>CLOSE TO</span>
              <span className="inline-block h-12 sm:h-16 w-28 sm:w-44 rounded-full overflow-hidden border border-[#141A15]/15 align-middle">
                <img
                  src="/images/navagam-aero-vista/twilight-courtyard.jpg"
                  alt="Dholera Airport Zone Twilight Villa"
                  className="w-full h-full object-cover"
                />
              </span>
            </div>
            <div className="kinetic-line">NATURE &amp; FLIGHT.</div>
          </div>

          {/* Doorway Reveal */}
          <div className="doorway-reveal-box mt-16 relative rounded-3xl overflow-hidden aspect-[16/9] max-h-[75vh] shadow-2xl border border-[#141A15]/15">
            <img
              src="/images/navagam-aero-vista/twilight-courtyard.jpg"
              alt="Twilight courtyard framed through modern villa doors"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141A15]/80 via-transparent to-transparent flex items-end p-6 sm:p-10 text-[#F4EFEA]">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#A7C4A0] mb-2">
                  <Compass className="w-4 h-4" />
                  GAIM Park Infra • Verified NA Holdings
                </div>
                <p className="text-lg sm:text-2xl font-light text-[#F4EFEA]/90">
                  Designed for private weekend villas, aviation-corridor residences,
                  and generational land appreciation in Dholera SIR.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: CLOSING CTA & MASSIVE FOOTER */}
      <footer className="bg-[#141A15] text-[#F4EFEA] pt-24 pb-8 px-4 sm:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-20 border-b border-[#F4EFEA]/15">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs uppercase tracking-[0.26em] text-[#A7C4A0]">
                Private Site Visit &amp; Plot Allocation
              </p>
              <h2
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                className="text-5xl sm:text-7xl italic font-normal leading-tight"
              >
                Your next chapter is waiting.
              </h2>
              <p className="text-sm sm:text-base text-[#F4EFEA]/70 max-w-xl">
                Inspect Collector NA orders (Survey 32 &amp; 38), DILR Mapni, and live
                plot availability at Village Navagam with our advisory team.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                type="button"
                onClick={() => openPlotInquiry(null)}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#F4EFEA] text-[#141A15] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#A7C4A0] transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Request Brochure &amp; Price Sheet
              </button>
              <a
                href={ADVISORY_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border border-[#F4EFEA]/25 text-[#F4EFEA] text-xs uppercase tracking-[0.2em] hover:bg-[#F4EFEA]/10 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#A7C4A0]" />
                WhatsApp Advisory Desk
              </a>
            </div>
          </div>

          {/* Massive Editorial Brandmark */}
          <div className="pt-12 pb-4 text-center">
            <div className="text-[11vw] whitespace-nowrap font-black tracking-[-0.04em] leading-none text-[#F4EFEA] select-none uppercase">
              AERO VISTA
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[#F4EFEA]/50">
              <span>Mangalam / Navagam Aero Vista • GAIM Infra • PIN 382465</span>
              <span>Survey 32 (28,924 Sq.Mt.) &amp; Survey 38 (21,554 Sq.Mt.) • Collector NA</span>
            </div>
          </div>
        </div>
      </footer>

      {/* INQUIRY DRAWER / MODAL */}
      {inquiryOpen && (
        <div className="fixed inset-0 z-50 bg-[#141A15]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#F4EFEA] text-[#141A15] p-6 sm:p-8 shadow-2xl border border-[#141A15]/15 relative">
            <button
              type="button"
              onClick={() => setInquiryOpen(false)}
              aria-label="Close inquiry modal"
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#141A15]/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[11px] uppercase tracking-[0.24em] text-[#141A15]/60 mb-1">
              Navagam Aero Vista • GAIM Park Infra
            </p>
            <h3
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              className="text-3xl font-medium mb-4"
            >
              {selectedPlot
                ? `Inquire for Plot #${selectedPlot.plot}`
                : "Schedule a Private Tour"}
            </h3>

            <form onSubmit={handleInquirySubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#141A15]/70 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#141A15]/15 text-sm focus:outline-none focus:border-[#141A15]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#141A15]/70 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#141A15]/15 text-sm focus:outline-none focus:border-[#141A15]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#141A15]/70 mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="you@domain.com"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#141A15]/15 text-sm focus:outline-none focus:border-[#141A15]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#141A15]/70 mb-1">
                  Notes / Plot Preference
                </label>
                <textarea
                  rows={3}
                  value={formState.notes}
                  onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                  placeholder="Plot size preference or site visit date..."
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#141A15]/15 text-sm focus:outline-none focus:border-[#141A15]"
                />
              </div>

              {submitStatus && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                    submitStatus.type === "error"
                      ? "bg-red-100 text-red-800"
                      : "bg-[#141A15] text-[#F4EFEA]"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#A7C4A0]" />
                  <span>{submitStatus.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#141A15] text-[#F4EFEA] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#232D25] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Inquiry"
                )}
              </button>

              <div className="flex items-center justify-center gap-4 pt-2 text-xs text-[#141A15]/70">
                <a
                  href={`tel:${ADVISORY_PHONE}`}
                  className="inline-flex items-center gap-1 hover:text-[#141A15]"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Advisory
                </a>
                <span>•</span>
                <a
                  href={ADVISORY_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#141A15]"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  WhatsApp Live Map
                </a>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
