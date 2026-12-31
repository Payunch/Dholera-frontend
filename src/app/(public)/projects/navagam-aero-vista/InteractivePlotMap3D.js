"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Box,
  Compass,
  Layers,
  MapPin,
  Ruler,
  Sparkles,
} from "lucide-react";

function getPlotCategory(plotNo) {
  if (plotNo >= 137 && plotNo <= 140) return "anchor";
  if ((plotNo >= 98 && plotNo <= 115) || (plotNo >= 118 && plotNo <= 135)) {
    return "premium";
  }
  if (
    (plotNo >= 1 && plotNo <= 6) ||
    (plotNo >= 39 && plotNo <= 46) ||
    plotNo === 97 ||
    plotNo === 116 ||
    plotNo === 117 ||
    plotNo === 136
  ) {
    return "mid";
  }
  return "compact";
}

const CATEGORY_META = {
  compact: {
    label: "Compact / Standard",
    shortLabel: "~250 Sq.Yd",
    chipClass: "bg-[#E6DFD5] text-[#141A15] border-[#141A15]/20",
    tileClass:
      "bg-[#E6DFD5] hover:bg-[#D7CBB9] text-[#141A15] border-[#141A15]/20",
  },
  mid: {
    label: "Mid-Size / Corner",
    shortLabel: "300–400 Sq.Yd",
    chipClass: "bg-[#A7C4A0]/35 text-[#141A15] border-[#4A6B44]/35",
    tileClass:
      "bg-[#C9DEC3] hover:bg-[#B2CFA9] text-[#141A15] border-[#4A6B44]/30",
  },
  premium: {
    label: "Premium Large",
    shortLabel: "~600 Sq.Yd",
    chipClass: "bg-[#2C3E30] text-[#F4EFEA] border-[#2C3E30]",
    tileClass:
      "bg-[#2C3E30] hover:bg-[#1E2B21] text-[#F4EFEA] border-[#F4EFEA]/20",
  },
  anchor: {
    label: "Anchor / Mega Plot",
    shortLabel: "1,800+ Sq.Yd",
    chipClass: "bg-[#C89D54] text-[#141A15] border-[#9A7432]",
    tileClass:
      "bg-[#C89D54] hover:bg-[#B68B42] text-[#141A15] border-[#141A15]/25",
  },
};

const ON_SITE_AMENITIES = [
  { id: 1, name: "Temple", zone: "Near Plot 137 • 18m Approach" },
  { id: 2, name: "Badminton Court", zone: "Central Spine" },
  { id: 3, name: "Pickleball Court", zone: "Central Spine" },
  { id: 4, name: "Yoga Garden", zone: "Green Belt" },
  { id: 5, name: "Garden Area", zone: "Central Lawn" },
  { id: 6, name: "Children's Play Area", zone: "Family Zone" },
  { id: 7, name: "Open Gymnasium", zone: "Wellness Deck" },
  { id: 8, name: "Seating Area", zone: "Promenade" },
  { id: 9, name: "Senior Citizen Park", zone: "Quiet Corner" },
  { id: 10, name: "Gazebo & Play Area", zone: "Social Hub" },
];

export default function InteractivePlotMap3D({
  rows = [],
  printedTotals,
  onSelectPlotForInquiry,
}) {
  const [viewMode, setViewMode] = useState("3d"); // "3d" | "2d"
  const [unitMode, setUnitMode] = useState("imperial"); // "imperial" (Sq.Yd/Ft) | "metric" (Sq.Mt/m)
  const [filterCat, setFilterCat] = useState("all");
  const [activePlotNo, setActivePlotNo] = useState(137);

  const enrichedRows = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        category: getPlotCategory(r.plot),
        roadWidth:
          r.plot >= 116 && r.plot <= 137
            ? "18m Main Approach Road"
            : r.plot >= 98 && r.plot <= 115
              ? "12m Internal Spine Road"
              : "9m Internal Branch Road",
      })),
    [rows]
  );

  const filteredRows = useMemo(() => {
    if (filterCat === "all") return enrichedRows;
    return enrichedRows.filter((r) => r.category === filterCat);
  }, [enrichedRows, filterCat]);

  const activePlot = useMemo(
    () =>
      enrichedRows.find((r) => r.plot === activePlotNo) ||
      enrichedRows[0] ||
      null,
    [enrichedRows, activePlotNo]
  );

  const anchorPlots = useMemo(
    () => enrichedRows.filter((r) => r.plot >= 137 && r.plot <= 140),
    [enrichedRows]
  );

  const premiumPlots = useMemo(
    () =>
      enrichedRows.filter(
        (r) => (r.plot >= 98 && r.plot <= 115) || (r.plot >= 118 && r.plot <= 135)
      ),
    [enrichedRows]
  );

  const standardAndMidPlots = useMemo(
    () =>
      enrichedRows.filter(
        (r) =>
          !(r.plot >= 137 && r.plot <= 140) &&
          !((r.plot >= 98 && r.plot <= 115) || (r.plot >= 118 && r.plot <= 135))
      ),
    [enrichedRows]
  );

  const isHighlighted = (plot) =>
    filterCat === "all" || plot.category === filterCat;

  return (
    <div className="rounded-3xl bg-white border border-[#141A15]/12 p-5 sm:p-8 lg:p-10 shadow-sm">
      {/* Header + Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4EFEA] border border-[#141A15]/10 text-[11px] uppercase tracking-[0.2em] text-[#141A15]/80 mb-3">
            <Compass className="w-3.5 h-3.5" />
            Proposed Plotting Layout • 140 Plots (136 Residential + 4 Anchor)
          </div>
          <h3
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            className="text-3xl sm:text-5xl font-medium text-[#141A15]"
          >
            Interactive <span className="italic">3D Masterplan</span>
          </h3>
          <p className="text-xs sm:text-sm text-[#141A15]/65 mt-1.5">
            Area Table Totals: Carpet{" "}
            <strong>
              {unitMode === "imperial"
                ? `${printedTotals?.carpetSqYd?.toLocaleString() || "37,102.32"} Sq.Yd`
                : `${printedTotals?.carpetSqM?.toLocaleString() || "31,022.01"} Sq.Mt`}
            </strong>{" "}
            • Super Built-Up{" "}
            <strong>
              {unitMode === "imperial"
                ? `${printedTotals?.superBuiltUpSqYd?.toLocaleString() || "60,372.01"} Sq.Yd`
                : `${printedTotals?.superBuiltUpSqM?.toLocaleString() || "50,478.27"} Sq.Mt`}
            </strong>{" "}
            • Loading ~38.54%
          </p>
        </div>

        {/* View & Unit Toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full bg-[#F4EFEA] p-1 border border-[#141A15]/10">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === "3d"
                  ? "bg-[#141A15] text-[#F4EFEA]"
                  : "text-[#141A15]/70 hover:text-[#141A15]"
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D Isometric
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === "2d"
                  ? "bg-[#141A15] text-[#F4EFEA]"
                  : "text-[#141A15]/70 hover:text-[#141A15]"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              2D Top-Down
            </button>
          </div>

          <div className="inline-flex rounded-full bg-[#F4EFEA] p-1 border border-[#141A15]/10">
            <button
              type="button"
              onClick={() => setUnitMode("imperial")}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider transition-all cursor-pointer ${
                unitMode === "imperial"
                  ? "bg-[#141A15] text-[#F4EFEA]"
                  : "text-[#141A15]/70 hover:text-[#141A15]"
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              Sq.Yd / Ft
            </button>
            <button
              type="button"
              onClick={() => setUnitMode("metric")}
              className={`px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider transition-all cursor-pointer ${
                unitMode === "metric"
                  ? "bg-[#141A15] text-[#F4EFEA]"
                  : "text-[#141A15]/70 hover:text-[#141A15]"
              }`}
            >
              Sq.Mt / m
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-5 border-b border-[#141A15]/10">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
              filterCat === "all"
                ? "bg-[#141A15] text-[#F4EFEA] border-[#141A15]"
                : "bg-[#F4EFEA] text-[#141A15]/75 border-[#141A15]/10 hover:bg-[#141A15]/10"
            }`}
          >
            All 140 Plots
          </button>
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterCat(key)}
              className={`px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
                filterCat === key
                  ? "bg-[#141A15] text-[#F4EFEA] border-[#141A15]"
                  : `${meta.chipClass} opacity-85 hover:opacity-100`
              }`}
            >
              {meta.label} ({meta.shortLabel})
            </button>
          ))}
        </div>

        <span className="text-xs text-[#141A15]/60">
          Showing <strong>{filteredRows.length}</strong> of 140 plots • Click any plot to inspect
        </span>
      </div>

      {/* Main 3D Map + Side Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive 3D Isometric / 2D Plotting Canvas */}
        <div className="lg:col-span-8 rounded-3xl bg-[#F4EFEA] border border-[#141A15]/10 p-4 sm:p-6 overflow-hidden">
          {/* Cardinal Site Boundaries (Mapni) */}
          <div className="mb-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] uppercase tracking-[0.16em]">
            <div className="px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#141A15]/10 text-[#141A15]/80">
              <strong className="text-[#141A15]">N:</strong> S.No. 39
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#141A15]/10 text-[#141A15]/80">
              <strong className="text-[#141A15]">S:</strong> S.No. 30 &amp; 31
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#141A15]/10 text-[#141A15]/80">
              <strong className="text-[#141A15]">E:</strong> S.No. 37 (NA38) &amp; 33 (NA32)
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#141A15]/10 text-[#141A15]/80">
              <strong className="text-[#141A15]">W:</strong> S.No. 10 (Approach Rd)
            </div>
          </div>

          <div
            className="transition-transform duration-700 ease-out origin-center"
            style={{
              transform:
                viewMode === "3d"
                  ? "perspective(1400px) rotateX(28deg) rotateZ(-6deg) scale(0.96)"
                  : "perspective(1400px) rotateX(0deg) rotateZ(0deg) scale(1)",
            }}
          >
            {/* 18m Main Approach Road */}
            <div className="mb-3 px-4 py-2 rounded-xl bg-[#141A15] text-[#F4EFEA] flex items-center justify-between text-[11px] uppercase tracking-[0.2em] shadow-md">
              <span>18 MT Main Approach Road (Plots 116–137)</span>
              <span className="text-[#A7C4A0]">Temple Zone • Near Plot 137</span>
            </div>

            {/* Anchor / Mega Plots (137-140) */}
            <div className="mb-3">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#141A15]/55 mb-1.5">
                Anchor / Mega Plots (#137 – #140)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {anchorPlots.map((plot) => {
                  const active = activePlotNo === plot.plot;
                  const dim = !isHighlighted(plot);
                  return (
                    <button
                      key={plot.plot}
                      type="button"
                      onClick={() => setActivePlotNo(plot.plot)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer shadow-sm ${
                        CATEGORY_META.anchor.tileClass
                      } ${active ? "ring-2 ring-[#141A15] scale-[1.03]" : ""} ${
                        dim ? "opacity-25" : "opacity-100"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>#{plot.plot}</span>
                        <span>
                          {unitMode === "imperial"
                            ? `${plot.superBuiltUpSqYd} Yd²`
                            : `${plot.superBuiltUpSqM} m²`}
                        </span>
                      </div>
                      <div className="text-[10px] opacity-80 mt-0.5">
                        {unitMode === "imperial"
                          ? `${plot.frontFt}×${plot.depthFt} ft`
                          : `${plot.frontM}×${plot.depthM} m`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 12m Internal Spine Road */}
            <div className="my-2.5 px-3 py-1.5 rounded-lg bg-[#141A15]/15 text-[#141A15] text-[10px] uppercase tracking-[0.22em] text-center font-semibold">
              12 MT Internal Main Spine Road
            </div>

            {/* Premium Large Plots (98-115, 118-135) */}
            <div className="mb-3">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#141A15]/55 mb-1.5">
                Premium Large Plots (#98–115 &amp; #118–135)
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-9 lg:grid-cols-12 gap-1.5">
                {premiumPlots.map((plot) => {
                  const active = activePlotNo === plot.plot;
                  const dim = !isHighlighted(plot);
                  return (
                    <button
                      key={plot.plot}
                      type="button"
                      onClick={() => setActivePlotNo(plot.plot)}
                      title={`Plot #${plot.plot} • ${plot.superBuiltUpSqYd} Sq.Yd`}
                      className={`py-2 px-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                        CATEGORY_META.premium.tileClass
                      } ${active ? "ring-2 ring-[#C89D54] scale-105" : ""} ${
                        dim ? "opacity-20" : "opacity-100"
                      }`}
                    >
                      {plot.plot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Central Amenities Belt + 9m Branch Roads */}
            <div className="my-3 p-3 rounded-2xl bg-[#A7C4A0]/25 border border-[#4A6B44]/25">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#141A15]/75 font-semibold mb-2">
                Central Green &amp; 10 On-Site Amenities • 9 MT Internal Branch Roads
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ON_SITE_AMENITIES.map((a) => (
                  <span
                    key={a.id}
                    className="px-2 py-0.5 rounded-full bg-white/85 text-[#141A15] text-[10px] border border-[#141A15]/10"
                  >
                    {a.id}. {a.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Standard & Mid-Size/Corner Plots (1-97, 116-117, 136) */}
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#141A15]/55 mb-1.5">
                Standard &amp; Mid-Size / Corner Plots (#1–97, #116–117, #136)
              </div>
              <div className="grid grid-cols-8 sm:grid-cols-12 lg:grid-cols-14 gap-1">
                {standardAndMidPlots.map((plot) => {
                  const active = activePlotNo === plot.plot;
                  const dim = !isHighlighted(plot);
                  const meta = CATEGORY_META[plot.category];
                  return (
                    <button
                      key={plot.plot}
                      type="button"
                      onClick={() => setActivePlotNo(plot.plot)}
                      title={`Plot #${plot.plot} • ${plot.superBuiltUpSqYd} Sq.Yd`}
                      className={`py-1.5 px-1 rounded-md border text-[10px] font-semibold transition-all cursor-pointer ${
                        meta.tileClass
                      } ${active ? "ring-2 ring-[#141A15] scale-110 z-10" : ""} ${
                        dim ? "opacity-20" : "opacity-100"
                      }`}
                    >
                      {plot.plot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Active Plot Side Inspector */}
        <div className="lg:col-span-4 rounded-3xl bg-[#141A15] text-[#F4EFEA] p-6 sm:p-7 shadow-xl sticky top-6">
          {activePlot ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#A7C4A0]">
                  {CATEGORY_META[activePlot.category].label}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#F4EFEA]/10 text-[11px] uppercase tracking-wider">
                  Plot #{activePlot.plot}
                </span>
              </div>

              <h4
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                className="text-4xl font-normal mb-1"
              >
                Plot <span className="italic">#{activePlot.plot}</span>
              </h4>
              <p className="text-xs text-[#F4EFEA]/65 flex items-center gap-1.5 mb-6">
                <MapPin className="w-3.5 h-3.5 text-[#A7C4A0]" />
                {activePlot.roadWidth}
              </p>

              <div className="space-y-3 text-sm border-y border-[#F4EFEA]/15 py-5 mb-6">
                <div className="flex justify-between">
                  <span className="text-[#F4EFEA]/65">Dimensions (Front × Depth)</span>
                  <span className="font-semibold">
                    {unitMode === "imperial"
                      ? `${activePlot.frontFt} ft × ${activePlot.depthFt} ft`
                      : `${activePlot.frontM} m × ${activePlot.depthM} m`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F4EFEA]/65">Carpet Area</span>
                  <span className="font-semibold">
                    {unitMode === "imperial"
                      ? `${activePlot.carpetSqYd} Sq.Yd`
                      : `${activePlot.carpetSqM} Sq.Mt`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F4EFEA]/65">Super Built-Up (SBUA)</span>
                  <span className="font-bold text-[#A7C4A0]">
                    {unitMode === "imperial"
                      ? `${activePlot.superBuiltUpSqYd} Sq.Yd`
                      : `${activePlot.superBuiltUpSqM} Sq.Mt`}
                  </span>
                </div>
                <div className="flex justify-between text-xs pt-1 text-[#F4EFEA]/60">
                  <span>Alternate Unit</span>
                  <span>
                    {unitMode === "imperial"
                      ? `${activePlot.superBuiltUpSqM} Sq.Mt SBUA`
                      : `${activePlot.superBuiltUpSqYd} Sq.Yd SBUA`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlotForInquiry?.(activePlot)}
                className="w-full py-3.5 rounded-full bg-[#F4EFEA] text-[#141A15] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#A7C4A0] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Book / Inquire Plot #{activePlot.plot}
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-[#F4EFEA]/55 mt-4 leading-relaxed">
                Note: Layout shown is a <strong>Proposed Plotting Layout</strong> (NOC
                under process with Town Planning &amp; local authorities; ~90 working days).
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
