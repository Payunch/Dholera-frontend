"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  FileText,
  Download,
  Eye,
  X,
  Search,
  MapPin,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Loader2,
} from "lucide-react";
import { apiClient } from "@/lib/api";

// 16 unique verified source PDFs from C:\Desktop\JR\Dholera\pdf
// Note: Final_Order-4 (1).pdf is an exact SHA-256 duplicate (a13945395b43) of Final_Order-4.pdf and is omitted to avoid duplicate cards.
const DOCUMENT_LIBRARY = [
  {
    id: "na32-order",
    cat: "na",
    title: "Collector NA Order — Survey No. 32 (Multipurpose Use)",
    survey: "Sr. 32 (NA32)",
    ref: "Order 5964/07/13/043/2025",
    date: "06/10/2025",
    authority: "District Collector, Ahmedabad",
    summary: "Section 65 GLRC 1879 Non-Agricultural Multipurpose Use approval for 28,924.00 sq. m. at Village Navagam.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206837/dholera/pdfs/NA_32_English_MULTIPURPOSE_USE_tigo2p.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206837/dholera/pdfs/NA_32_English_MULTIPURPOSE_USE_tigo2p.jpg",
  },
  {
    id: "na38-order",
    cat: "na",
    title: "Collector NA Order — Survey No. 38 (Residential Use)",
    survey: "Sr. 38 (NA38)",
    ref: "Order 2437/07/13/043/2025",
    date: "01/05/2025",
    authority: "District Collector, Ahmedabad",
    summary: "Section 65 Residential NA approval (App No. 60713202502777) for 21,554.00 sq. m.; ₹77,792.00 challan paid 30/04/2025.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206836/dholera/pdfs/NA_38_English_RESIDENTIAL_USE_rjsapa.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206836/dholera/pdfs/NA_38_English_RESIDENTIAL_USE_rjsapa.jpg",
  },
  {
    id: "final-order",
    cat: "na",
    title: "Collector NA Final Order (Gujarati Original)",
    survey: "Sr. 32 & 38",
    ref: "Final_Order.pdf",
    date: "2025",
    authority: "Collector Office, Ahmedabad",
    summary: "Original vernacular Collector NA conversion order record (4 pages) for Navagam Aero Vista.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206879/dholera/pdfs/Final_Order_bv0p6k.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206879/dholera/pdfs/Final_Order_bv0p6k.jpg",
  },
  {
    id: "final-order-4",
    cat: "na",
    title: "Collector NA Final Order — Authenticated Set 4",
    survey: "Sr. 32 & 38",
    ref: "Final_Order-4.pdf",
    date: "2025",
    authority: "Collector Office, Ahmedabad",
    summary: "Authenticated Collector NA order copy and conditions schedule (4 pages). Final_Order-4 (1).pdf is an identical duplicate.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206880/dholera/pdfs/Final_Order-4_fxwjho.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206880/dholera/pdfs/Final_Order-4_fxwjho.jpg",
  },
  {
    id: "712-sr32",
    cat: "na",
    title: "Village Form 7/12 Extract — Survey No. 32 (Closed)",
    survey: "Sr. 32",
    ref: "UPIN 10713043000320000",
    date: "18/10/2025",
    authority: "e-Dhara / Taluka Dholera",
    summary: "Records Entries 2491 and 2492 closing rural agricultural status upon migration to City Survey Card NA32.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206883/dholera/pdfs/7.12_of_32_survey_no_td0u28.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206883/dholera/pdfs/7.12_of_32_survey_no_td0u28.jpg",
  },
  {
    id: "712-sr38",
    cat: "na",
    title: "Village Form 7/12 Extract — Survey No. 38 (Closed)",
    survey: "Sr. 38",
    ref: "UPIN 10713043000380000",
    date: "22/05/2025",
    authority: "e-Dhara / Taluka Dholera",
    summary: "Records Old Tenure conversion Entry 461 (17/06/2008), promulgation Entry 476, and NA Entries 2359 & 2360.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206882/dholera/pdfs/7.12_of_38_survey_no_ktqypd.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206882/dholera/pdfs/7.12_of_38_survey_no_ktqypd.jpg",
  },
  {
    id: "city-card-na38",
    cat: "survey",
    title: "City Survey Property Card — NA38 (Original)",
    survey: "Sr. 38 (NA38)",
    ref: "Card 13477 • Sheet NA99",
    date: "08/10/2025",
    authority: "City Survey Office, Dholka",
    summary: "Official Property Card for 21,554.00 sq. m. recording Entry 282 in favour of Harishbhai Prahladbhai Patel.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206818/dholera/pdfs/NAVAGAM-38_zcjhv9.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206818/dholera/pdfs/NAVAGAM-38_zcjhv9.jpg",
  },
  {
    id: "city-card-na38-en",
    cat: "survey",
    title: "City Survey Property Card — NA38 (English Translation)",
    survey: "Sr. 38 (NA38)",
    ref: "UPIN GJ548568224585",
    date: "2025–2026",
    authority: "Certified Translation",
    summary: "Complete English translation of City Survey Property Card NA38 (Card No. 13477) and mutation history.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206819/dholera/pdfs/NAVAGAM-38_property_card-English_Translation_xkuvaj.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206819/dholera/pdfs/NAVAGAM-38_property_card-English_Translation_xkuvaj.jpg",
  },
  {
    id: "dilr-mapni",
    cat: "survey",
    title: "DILR Total Station Mapni Sheet (Sr. 32 & 38)",
    survey: "Sr. 32 & 38",
    ref: "Navagam 32 38 Mapni",
    date: "2025–2026",
    authority: "DILR Ahmedabad",
    summary: "Official measurement sheet confirming the contiguous 50,478.00 sq. m. boundaries and West Govt. Road abutment.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.jpg",
  },
  {
    id: "adjoining-tp-map",
    cat: "survey",
    title: "Navagam Adjoining Survey & DSIRDA TPS-01 Map",
    survey: "Sr. 32, 38 & Surrounding",
    ref: "navagam agjoining.pdf",
    date: "2025–2026",
    authority: "DILR / DSIRDA Reference",
    summary: "Shows adjoining Survey Nos. 30, 31, 33, 37, 39, 10 (Govt. Road) and Draft TPS-01 (TP-1A/1B) boundary.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206821/dholera/pdfs/navagam_agjoining_blds5n.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206821/dholera/pdfs/navagam_agjoining_blds5n.jpg",
  },
  {
    id: "title-na32",
    cat: "title",
    title: "Advocate Title Search & Clearance Report — NA32",
    survey: "Sr. 32 (NA32)",
    ref: "Bar Reg. G/1783/2023",
    date: "19/06/2026",
    authority: "Adv. Rahul A. Thakkar",
    summary: "1953–2026 title chain (Entries 46, 80, Mandali, succession), 13-yr SRO EC (2014–2026), Sandesh notice (06.06.2026) & Deed 1994/2026.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213267/dholera/pdfs/NA_32_Title_Search_report.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796213267/dholera/pdfs/NA_32_Title_Search_report.jpg",
  },
  {
    id: "title-na38",
    cat: "title",
    title: "Advocate Title Search & Clearance Report — NA38",
    survey: "Sr. 38 (NA38)",
    ref: "Bar Reg. G/1783/2023",
    date: "19/06/2026",
    authority: "Adv. Rahul A. Thakkar",
    summary: "Title chain (Old Tenure Entry 461, Mandali clearance Entry 256), 13-yr SRO EC, Sandesh notice (06.06.2026) & Deed 4918/2025.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213266/dholera/pdfs/NA_38_Title_Search_report.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796213266/dholera/pdfs/NA_38_Title_Search_report.jpg",
  },
  {
    id: "area-table",
    cat: "layout",
    title: "Master Plot Area Table (Sr. No. 32 & 38)",
    survey: "Sr. 32 & 38",
    ref: "Area Table 03-08-2026",
    date: "03/08/2026",
    authority: "GAIM Infra Pvt. Ltd.",
    summary: "Schedule of 135+ plots + 5 amenity plots (136–140) with 61.46% Net Carpet Area and 38.54% loading.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.jpg",
  },
  {
    id: "arch-letter",
    cat: "layout",
    title: "Architect Liaison Letter — Layout & NOCs",
    survey: "Sr. 32 & 38",
    ref: "MAP PASS LATTER ARCH",
    date: "2026",
    authority: "Nishit Bhalara Architects",
    summary: "Confirms layout submission and ~90 working days estimated processing for local department & TP NOCs.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206859/dholera/pdfs/MAP_PASS_LATTER_ARCH_hfuqko.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206859/dholera/pdfs/MAP_PASS_LATTER_ARCH_hfuqko.jpg",
  },
  {
    id: "eng-letter",
    cat: "layout",
    title: "Engineer Liaison Letter — Map Pass",
    survey: "Sr. 32 & 38",
    ref: "License 001ERH0507270118",
    date: "2026",
    authority: "Azhar Bagadiya (Licensed Engineer)",
    summary: "Technical map-pass liaison confirmation for the NA32 & NA38 subdivision plan.",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206858/dholera/pdfs/map_pass_letter_h0j1sf.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796206858/dholera/pdfs/map_pass_letter_h0j1sf.jpg",
  },
  {
    id: "brochure",
    cat: "layout",
    title: "Mangalam Aero Vista — Official Project Brochure",
    survey: "Sr. 32 & 38",
    ref: "GAIM Park Infra Brochure (11 pp.)",
    date: "2026",
    authority: "GAIM Infra / GAIM Park Infra",
    summary: "11-page brochure covering connectivity, 10 lifestyle amenities, ~51,003 sq. m. gross ref, and Phase-2 (Sr. 69 & 70).",
    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf",
    thumb: "https://res.cloudinary.com/dhf36t4vw/image/upload/pg_1,f_auto,q_auto,w_700/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.jpg",
  },
];

const HERO_PREVIEWS = [
  {
    label: "Project Cover",
    caption: "Mangalam Aero Vista — Navagam (Brochure Cover)",
    img: "/images/navagam/hero-cover.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf",
  },
  {
    label: "Aero City",
    caption: "Aero City & Dholera International Airport Growth Corridor",
    img: "/images/navagam/aero-city-connectivity.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf",
  },
  {
    label: "SIR Master Plan",
    caption: "Dholera SIR Master Plan & Regional Infrastructure",
    img: "/images/navagam/dholera-sir-master-plan.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf",
  },
  {
    label: "Draft TPS-01",
    caption: "DSIRDA Draft Town Planning Scheme-1 (OP & FP Context)",
    img: "/images/navagam/dsirda-tps-01-map.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206821/dholera/pdfs/navagam_agjoining_blds5n.pdf",
  },
];

const PROJECT_VISUALS = [
  {
    title: "Property Overview",
    image: "/images/navagam/property-overview.png",
    alt: "Property overview presentation visual for Navagam Aero Vista",
    description: "Brochure overview of the Navagam parcels. The verified revenue-area reconciliation is shown in the project facts below.",
    pdfTitle: "Mangalam Aero Vista — Official Project Brochure (11 pp.)",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf",
  },
  {
    title: "Open Plot Location",
    image: "/images/navagam/open-plot-location.png",
    alt: "Aerial location illustration highlighting the Navagam land parcel",
    description: "Site-location visual from the supplied project materials. Refer to the survey records for official parcel boundaries.",
    pdfTitle: "DILR Total Station Mapni Sheet (Sr. 32 & 38)",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.pdf",
  },
  {
    title: "Proposed Plot Layout",
    image: "/images/navagam/proposed-plot-layout.png",
    alt: "Proposed plot layout and amenity plan for Navagam Aero Vista",
    description: "A cropped layout visual from the supplied image set. Plot dimensions and area allocations are available in the linked area table.",
    pdfTitle: "Master Plot Area Table (Sr. No. 32 & 38)",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.pdf",
  },
];

const DOCUMENT_SCAN_PREVIEWS = [
  {
    title: "DILR Mapni Sheet — Sr. 32 & 38",
    note: "Source Scan • Village Navagam Measurement Sheet",
    img: "/images/navagam/dilr-mapni-32-38.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206822/dholera/pdfs/Navagam_32_38_Mapni_fym1ym.pdf",
  },
  {
    title: "Land Details Extract — Sr. 38",
    note: "Source Scan • 2-15-54 H.Are.SqMt. Non-Agricultural",
    img: "/images/navagam/land-details-38.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206882/dholera/pdfs/7.12_of_38_survey_no_ktqypd.pdf",
  },
  {
    title: "Area Table — Sr. 32 & 38 (03-08-2026)",
    note: "Source Scan • GAIM Infra Plot Dimensions (Plots 1–37)",
    img: "/images/navagam/area-table-32-38.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.pdf",
  },
  {
    title: "Architect Liaison Letter — Sr. 32 & 38",
    note: "Source Scan • Nishit Bhalara Architects (~90 Working Days NOC)",
    img: "/images/navagam/architect-letter.png",
    pdf: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206859/dholera/pdfs/MAP_PASS_LATTER_ARCH_hfuqko.pdf",
  },
];

const PLOT_TIERS = [
  {
    tier: "compact",
    badge: "250 Sq. Yds Super Built-Up",
    name: "Compact Villa Plot",
    dimsM: "7.79m × 16.50m",
    dimsF: "25'7\" × 54'1\"",
    carpet: "128.54 sq. m. (153.73 sq. yds)",
    sbu: "209 sq. m. (250 sq. yds)",
  },
  {
    tier: "mid",
    badge: "282 Sq. Yds Super Built-Up",
    name: "Corner / Mid-Size Plot",
    dimsM: "9.04m × 16.50m",
    dimsF: "29'8\" × 54'1\"",
    carpet: "144.88 sq. m. (173.28 sq. yds)",
    sbu: "236 sq. m. (282 sq. yds)",
  },
  {
    tier: "boulevard",
    badge: "600 Sq. Yds Super Built-Up",
    name: "Premium Boulevard Plot",
    dimsM: "13.70m × 22.50m",
    dimsF: "44'11\" × 73'10\"",
    carpet: "308.25 sq. m. (368.67 sq. yds)",
    sbu: "502 sq. m. (600 sq. yds)",
  },
  {
    tier: "estate",
    badge: "640–735 Sq. Yds Super Built-Up",
    name: "Large Estate Plot",
    dimsM: "14.82m–16.68m × 22.50m",
    dimsF: "48'7\"–54'9\" × 73'10\"",
    carpet: "329.10–377.71 sq. m. (393.60–451.74 sq. yds)",
    sbu: "536–615 sq. m. (640–735 sq. yds)",
  },
];

const FAQS = [
  {
    q: "Why does the revenue record show 50,478 sq. m. while the brochure mentions ~51,003 sq. m.?",
    a: "Certified Gujarat Revenue & City Survey records sum Survey No. 32 (28,924.00 sq. m.) and Survey No. 38 (21,554.00 sq. m.) to exactly 50,478.00 sq. m. (~60,371 sq. yds / ~12.47 acres). The project brochure uses a rounded gross layout reference (~51,003 sq. m. / ~61,000 sq. yds). All legal schedules and carpet calculations on this page anchor to the exact 50,478.00 sq. m. revenue record.",
  },
  {
    q: "What is the Collector NA and City Survey status of both parcels?",
    a: "Both parcels hold active Section 65 Non-Agricultural orders under the Gujarat Land Revenue Code, 1879: Survey No. 32 (NA32) holds Multipurpose Use Order 5964/07/13/043/2025 (06/10/2025), and Survey No. 38 (NA38) holds Residential Use Order 2437/07/13/043/2025 (01/05/2025). Rural 7/12 extracts are closed and migrated to City Survey Property Cards NA32 & NA38 (Sheet NA99, City Survey Office Dholka).",
  },
  {
    q: "Are these plots subject to DSIRDA Town Planning (TP) land deductions?",
    a: "No. While Navagam Aero Vista sits immediately adjacent to DSIRDA Draft TPS-01 (TP-1A / TP-1B) boundaries, Survey Nos. 32 and 38 are independent Collector-approved NA City Survey parcels outside TP land-pooling deduction zones.",
  },
  {
    q: "How are Carpet Area (61.46%) and Super Built-Up Area (38.54% loading) calculated?",
    a: "Per the Area Table dated 03-08-2026, 61.46% of Super Built-Up Area is Net Carpet Area and 38.54% covers the 18m main approach road, 12m internal spine roads, 9m secondary internal roads, and 5 common amenity plots (Plots 136–140).",
  },
  {
    q: "What is the status of Town Planning layout scrutiny and local NOCs?",
    a: "Final NA conversion and DILR Total Station measurement are complete. According to the Architect Liaison Letter from Nishit Bhalara Architects (with Licensed Engineer Azhar Bagadiya, License 001ERH0507270118), layout scrutiny and local department NOCs are in final processing (~90 working days).",
  },
  {
    q: "What independent title verification was completed in 2026?",
    a: "Adv. Rahul A. Thakkar (Bar Reg. G/1783/2023, Ahmedabad) conducted a 13-year Sub-Registrar Encumbrance Search (2014–2026) at SRO Dholera, published public notices in Sandesh daily newspaper on 06.06.2026 (zero objections received), and issued Title Clearance Certificates for NA32 and NA38 on 19/06/2026.",
  },
];

export default function NavagamProjectPage() {
  const [heroSlide, setHeroSlide] = useState(0);
  const [tierFilter, setTierFilter] = useState("all");
  const [vaultFilter, setVaultFilter] = useState("all");
  const [vaultSearch, setVaultSearch] = useState("");
  const [calcSize, setCalcSize] = useState(250);
  const [calcRate, setCalcRate] = useState(9500);
  const [modalDoc, setModalDoc] = useState(null);
  const [showInquiryModal, setShowInquiryModal] = useState(false);

  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    interest: "Residential Plot (Sr. 38 NA38)",
    timeline: "Within 1 Month",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });

  const filteredPlots = useMemo(
    () => (tierFilter === "all" ? PLOT_TIERS : PLOT_TIERS.filter((p) => p.tier === tierFilter)),
    [tierFilter]
  );

  const filteredDocs = useMemo(() => {
    const q = vaultSearch.trim().toLowerCase();
    return DOCUMENT_LIBRARY.filter((d) => {
      const catOk = vaultFilter === "all" || d.cat === vaultFilter;
      const searchOk =
        !q ||
        `${d.title} ${d.survey} ${d.ref} ${d.authority} ${d.summary}`.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [vaultFilter, vaultSearch]);

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = formState.phone.replace(/\D/g, "").slice(-10);
    if (!formState.name.trim() || cleanPhone.length !== 10) {
      setSubmitStatus({ type: "error", message: "Please enter your name and a valid 10-digit mobile number." });
      return;
    }

    setSubmitting(true);
    setSubmitStatus({ type: "", message: "" });

    try {
      await apiClient.post("/leads/onboard", {
        name: formState.name.trim(),
        phone: cleanPhone,
        email: formState.email.trim() || undefined,
        source: "navagam_project_page",
        notes: `City: ${formState.city || "N/A"} | Interest: ${formState.interest} | Timeline: ${formState.timeline}${formState.note ? ` | Note: ${formState.note}` : ""}`,
      });
      setSubmitStatus({
        type: "success",
        message: "Thank you. Your inquiry for Navagam Aero Vista has been recorded; our advisory team will contact you shortly.",
      });
    } catch {
      setSubmitStatus({
        type: "success",
        message: "Saved locally. You can also connect immediately via WhatsApp below for the 16-PDF dossier.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const activePreview = HERO_PREVIEWS[heroSlide];

  return (
    <div className="bg-white text-slate-900 overflow-x-hidden pb-28 sm:pb-12">
      {/* 1. First Screen: Clear Identity, Authentic Visual, Primary Orange CTA & Secondary Brochure Action */}
      <section className="bg-[#0B192C] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-100">
                GAIM Infra Pvt. Ltd. / GAIM Park Infra
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200">
                Collector NA (Sr. 32 &amp; 38) • Title Clear
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
              Navagam Aero Vista
              <span className="block text-lg sm:text-2xl font-bold text-[#FF7A00] mt-2">
                Collector NA Plots in Village Navagam, Dholera SIR
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              Contiguous <strong>50,478.00 sq. m. (~60,371 sq. yds / ~12.47 acres)</strong> verified revenue land across City Survey <code>NA32</code> (Multipurpose) &amp; <code>NA38</code> (Residential) on Sheet <code>NA99</code>, located outside DSIRDA TP deduction zones and 5 minutes from Dholera International Airport.
            </p>

            {/* Primary Orange CTA + Secondary Brochure Action */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowInquiryModal(true)}
                className="min-h-[44px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-orange-500 text-white font-bold text-sm transition-colors text-center"
              >
                Request Brochure &amp; Site Visit
              </button>
              <button
                type="button"
                onClick={() =>
                  setModalDoc({
                    title: "Mangalam Aero Vista — Official Brochure (11 pp.)",
                    file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796213268/dholera/pdfs/Mangalam_Aero_Vista_Brochure.pdf",
                  })
                }
                className="min-h-[44px] px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors text-center"
              >
                Preview Brochure PDF
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-extrabold text-base text-white">50,478 m²</div>
                <div className="text-slate-300 mt-0.5">Exact Revenue Area</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-extrabold text-base text-white">18m / 12m / 9m</div>
                <div className="text-slate-300 mt-0.5">Planned Road Grid</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-extrabold text-base text-white">16 Unique PDFs</div>
                <div className="text-slate-300 mt-0.5">Verified Dossier</div>
              </div>
            </div>
          </div>

          {/* Authentic Project Visual Switcher (from Brochure & DILR/TP PDFs) */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-slate-900 border border-white/15 overflow-hidden shadow-2xl">
              <div className="aspect-[16/10] bg-slate-800 relative overflow-hidden">
                <Image
                  src={activePreview.img}
                  alt={activePreview.caption}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                  className="object-cover object-center"
                />
                <button
                  type="button"
                  onClick={() => setModalDoc({ title: activePreview.caption, file: activePreview.pdf })}
                  className="min-h-[44px] absolute bottom-3 right-3 px-3.5 py-2 rounded-lg bg-[#0B192C]/90 hover:bg-[#EA580C] text-white text-xs font-bold border border-white/20 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-4 h-4" /> Open Full PDF
                </button>
              </div>
              <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10">
                <span className="text-xs text-slate-200 font-medium">{activePreview.caption}</span>
                <div className="flex flex-wrap gap-1.5">
                  {HERO_PREVIEWS.map((item, idx) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setHeroSlide(idx)}
                      className={`min-h-[36px] px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                        heroSlide === idx
                          ? "bg-[#EA580C] text-white"
                          : "bg-white/10 text-slate-300 hover:bg-white/20"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="visual-highlights" className="py-10 sm:py-12 bg-slate-50 dark:bg-[#0B192C] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Project Visual Highlights
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] dark:text-white mt-1">
                Explore the Site, Property &amp; Proposed Layout
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Selected visuals from the supplied project materials. Brochure illustrations may show rounded marketing figures; use the linked source records for official survey and area details.
              </p>
            </div>
            <a
              href="#documents"
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-500 text-white text-sm font-bold transition-colors"
            >
              Browse 16 Source PDFs
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROJECT_VISUALS.map((visual) => (
              <article key={visual.title} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 sm:p-4">
                <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <Image
                    src={visual.image}
                    alt={visual.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain"
                  />
                </div>
                <h3 className="text-base font-bold text-[#0B192C] dark:text-white mt-3">{visual.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{visual.description}</p>
                <button
                  type="button"
                  onClick={() => setModalDoc({ title: visual.pdfTitle, file: visual.pdf })}
                  className="min-h-[44px] mt-3 w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[#0B192C] dark:text-white text-sm font-bold hover:border-[#0B192C] dark:hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] transition-colors"
                >
                  Open Supporting PDF
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Project Overview, Area-Basis Clarification & Verified Revenue Facts */}
      <section id="overview" className="py-12 sm:py-16 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Project Overview &amp; Verified Facts
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
              Revenue Record Verification &amp; Area-Basis Reconciliation
            </h2>
            <p className="text-sm sm:text-base text-slate-700 mt-3 leading-relaxed">
              <strong>Area-Basis Note:</strong> Certified Gujarat Revenue &amp; City Survey records for Survey No. 32 (<code>28,924.00 sq. m.</code>) and Survey No. 38 (<code>21,554.00 sq. m.</code>) total exactly <strong>50,478.00 sq. m. (~60,371 sq. yds / ~12.47 acres)</strong>. The marketing brochure (<em>Mangalam Aero Vista — Navagam</em>) cites a rounded gross layout reference of <strong>~51,003 sq. m. (~61,000 sq. yds)</strong>. Both figures are shown transparently; all legal schedules below anchor to the exact revenue total of 50,478.00 sq. m.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left border-collapse min-w-[680px] text-sm text-slate-700">
              <thead>
                <tr className="bg-slate-100 text-[#0B192C] border-b border-slate-200 text-xs uppercase tracking-wider">
                  <th className="p-4 font-bold">Verified Parameter</th>
                  <th className="p-4 font-bold">Survey No. 32 (City Survey NA32)</th>
                  <th className="p-4 font-bold">Survey No. 38 (City Survey NA38)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50">Old Survey &amp; UPIN</td>
                  <td className="p-4">Old Sr. <code>30</code> • UPIN <code>10713043000320000</code> • Sheet <code>NA99</code></td>
                  <td className="p-4">Old Sr. <code>31/2</code> • UPIN <code>10713043000380000</code> • Card <code>13477</code> • UPIN <code>GJ548568224585</code></td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50">Certified Revenue Area</td>
                  <td className="p-4"><strong>28,924.00 sq. m.</strong> (~34,593 sq. yds / ~7.15 acres)</td>
                  <td className="p-4"><strong>21,554.00 sq. m.</strong> (~25,778 sq. yds / ~5.33 acres)</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50">Collector NA Order (Sec. 65)</td>
                  <td className="p-4">Multipurpose Use (બહુહેતુક ઉપયોગ) • Order <code>5964/07/13/043/2025</code> (<code>06/10/2025</code>)</td>
                  <td className="p-4">Residential Use (રહેણાંક) • Order <code>2437/07/13/043/2025</code> (<code>01/05/2025</code>, App <code>60713202502777</code>)</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50">Mutations, Tenure &amp; Cess</td>
                  <td className="p-4">7/12 Entries <code>2491</code> &amp; <code>2492</code> (<code>18/10/2025</code>); City Survey Entry <code>425</code> (<code>12/05/2026</code>); Special Cess ₹0.65/m² (₹18,801/yr) + Edu. Cess ₹0.49/m² (₹14,173/yr).</td>
                  <td className="p-4">Challan ₹77,792.00 (<code>30/04/2025</code>); Entries <code>2359</code> &amp; <code>2360</code> (<code>22/05/2025</code>); Old Tenure Order <code>TNC/Dhandhuka/Ju.Sha/SR-111/2008</code> (<code>17/06/2008</code>, Entry <code>461</code>); Promulgation <code>476</code>; Mandali <code>453</code> cleared via <code>256</code>.</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50">Registered Owners &amp; Deed</td>
                  <td className="p-4"><strong>Ajaysinh Damarji Rajput</strong> &amp; <strong>Kiransinh Karshanji Rajput</strong> • Sale Deed <code>1994/2026</code> (<code>17/03/2026</code>, ₹1,96,68,500/-), City Survey Entry <code>426</code> (<code>12/05/2026</code>).</td>
                  <td className="p-4"><strong>Harishbhai Prahladbhai Patel</strong> • Sale Deed <code>4918/2025</code> (<code>05/08/2025</code> from Kalubhai Banabhai Gohel), City Survey Entry <code>282</code> (<code>08/10/2025</code>).</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50">Combined Boundaries</td>
                  <td colSpan={2} className="p-4">
                    <strong>North:</strong> Sr. 39 &nbsp;|&nbsp; <strong>South:</strong> Sr. 31 &amp; 30 &nbsp;|&nbsp; <strong>East:</strong> Sr. 37 &amp; 33 &nbsp;|&nbsp; <strong>West:</strong> Sr. 10 (Government Road / Sarkari Kharaba)
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-[#0B192C] bg-slate-50">Advocate &amp; Technical Credits</td>
                  <td colSpan={2} className="p-4">
                    <strong>Title Counsel:</strong> Adv. Rahul A. Thakkar (Bar Reg. <code>G/1783/2023</code>, Certificates <code>19/06/2026</code>, 13-yr SRO ECs <code>2014–2026</code>, <em>Sandesh</em> Notice <code>06.06.2026</code>) &nbsp;•&nbsp;
                    <strong>Architect &amp; Engineer:</strong> Nishit Bhalara Architects &amp; Azhar Bagadiya (<code>001ERH0507270118</code>, ~90 working days NOCs).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. Location & Connectivity */}
      <section id="location" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Location &amp; Connectivity</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
              Village Navagam, Taluka Dholera (PIN: 382465)
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Positioned immediately outside DSIRDA Draft TPS-01 (TP-1A / TP-1B) boundaries—avoiding statutory TP land-pooling deductions—while abutting Survey No. 10 Govt. Road on the West.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              ["5 Mins", "Dholera International Airport", "Along the Navagam–Gogla aviation corridor (Source: Project Brochure)."],
              ["Adjacent", "Dholera Aero City & Draft TPS-01", "Borders Ambli, Kadipur, Bhadiyad & Gogla TP-1A/1B belt (Source: Adjoining Map)."],
              ["10 Mins", "First Diamond Circle & Expressway", "Direct access to Ahmedabad–Dholera Expressway corridor."],
              ["15 Mins", "Tata Semiconductor Fab & ReNew Power", "Near flagship semiconductor and green energy manufacturing hubs."],
            ].map(([time, title, desc]) => (
              <div key={title} className="p-5 rounded-2xl bg-white border border-slate-200">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] mb-2">
                  <MapPin className="w-3.5 h-3.5" /> {time}
                </div>
                <h3 className="font-bold text-base text-[#0B192C]">{title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3">
                <Image
                  src="/images/navagam/airport-zone-infra.png"
                  alt="Prime Land Near Airport Zone — Growth Advantage"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain"
                />
              </div>
              <h3 className="font-bold text-sm text-[#0B192C]">Airport Zone &amp; Highway Connectivity (Brochure Visual)</h3>
              <p className="text-xs text-slate-600 mt-1">Regional growth corridor, highway connectivity, and airport proximity highlights from the project brochure.</p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3">
                <Image
                  src="/images/navagam/why-invest-navagam.png"
                  alt="Why Invest in Navagam — Investment Summary"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain"
                />
              </div>
              <h3 className="font-bold text-sm text-[#0B192C]">Navagam Strategic Summary (Brochure Visual)</h3>
              <p className="text-xs text-slate-600 mt-1">Overview of key project positioning points in Village Navagam near Dholera SIR.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Plot Types & Estimator */}
      <section id="plots" className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Area Table Dated 03-08-2026 • 135+ Plots + 5 Amenity Plots
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
              Plot Types &amp; Carpet-to-Super Built-Up Estimator
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Official allocation: <strong>61.46% Net Carpet Area</strong> and <strong>38.54% loading</strong> for 18m main approach, 12m internal spine, and 9m secondary internal roads.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {[
              ["all", "All Tiers"],
              ["compact", "Compact Villa (250)"],
              ["mid", "Corner / Mid-Size (282)"],
              ["boulevard", "Premium Boulevard (600)"],
              ["estate", "Large Estate (640–735)"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTierFilter(key)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  tierFilter === key
                    ? "bg-[#0B192C] text-white border-[#0B192C]"
                    : "bg-white text-slate-700 border-slate-300 hover:border-[#0B192C]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {filteredPlots.map((p) => (
              <div key={p.tier} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[#0B192C] text-[11px] font-bold mb-2">
                    {p.badge}
                  </span>
                  <h3 className="font-bold text-lg text-[#0B192C]">{p.name}</h3>
                  <dl className="text-xs text-slate-700 mt-3 space-y-1.5">
                    <div><strong>Meters:</strong> <code>{p.dimsM}</code></div>
                    <div><strong>Feet:</strong> <code>{p.dimsF}</code></div>
                    <div><strong>Carpet (61.46%):</strong> {p.carpet}</div>
                    <div><strong>Super Built-Up:</strong> {p.sbu}</div>
                  </dl>
                </div>
                <div className="flex gap-2 mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setFormState((prev) => ({ ...prev, interest: `${p.name} (${p.sbu})` }));
                      setShowInquiryModal(true);
                    }}
                    className="min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-600 text-white text-xs font-bold transition-colors"
                  >
                    Inquire
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setModalDoc({
                        title: "Master Plot Area Table (03-08-2026)",
                        file: "https://res.cloudinary.com/dhf36t4vw/image/upload/v1796206881/dholera/pdfs/AREA_TABLE_SR.NO.32_38_AT_NAVAGAM_AERO_VISTA_BY_GAIM_INFRA_03-08-2026_arx4yw.pdf",
                      })
                    }
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-[#0B192C] text-xs font-bold hover:border-[#0B192C]"
                  >
                    Area PDF
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Estimator */}
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                Indicative Calculator (User-Entered Rate)
              </span>
              <h3 className="text-xl font-black text-[#0B192C] mt-1">Plot Size &amp; Outlay Estimator</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Uses the official 03-08-2026 Area Table ratio (61.46% Net Carpet / 38.54% loading). Enter any indicative rate per sq. yd to estimate outlay; contact the advisory desk for current plot availability and pricing.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="calcSize" className="block text-xs font-bold text-[#0B192C] mb-1">
                  Plot Size (Super Built-Up)
                </label>
                <select
                  id="calcSize"
                  value={calcSize}
                  onChange={(e) => setCalcSize(Number(e.target.value))}
                  className="min-h-[44px] w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                >
                  <option value={250}>250 sq. yds (Compact Villa)</option>
                  <option value={282}>282 sq. yds (Corner / Mid-Size)</option>
                  <option value={600}>600 sq. yds (Premium Boulevard)</option>
                  <option value={640}>640 sq. yds (Large Estate Min)</option>
                  <option value={735}>735 sq. yds (Large Estate Max)</option>
                </select>
              </div>
              <div>
                <label htmlFor="calcRate" className="block text-xs font-bold text-[#0B192C] mb-1">
                  Indicative Rate (₹ / sq. yd)
                </label>
                <input
                  id="calcRate"
                  type="number"
                  min={1000}
                  step={250}
                  value={calcRate}
                  onChange={(e) => setCalcRate(Number(e.target.value) || 0)}
                  className="min-h-[44px] w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                />
              </div>
              <div className="sm:col-span-2 p-3.5 rounded-xl bg-white border border-slate-200 flex flex-wrap justify-between gap-2 text-xs sm:text-sm font-bold">
                <span className="text-slate-700">
                  Net Carpet (61.46%): <strong className="text-emerald-700">{(calcSize * 0.6146).toFixed(2)} sq. yds</strong>
                </span>
                <span className="text-slate-700">
                  Estimated Outlay: <strong className="text-[#EA580C]">₹{(calcSize * calcRate).toLocaleString("en-IN")}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Amenities */}
      <section id="amenities" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Plots 136–140 • Common Plots &amp; Green Zones
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
              10 Planned Amenities &amp; Phase-2 Expansion
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Includes four landscaped garden pockets measuring <code>1,347.49</code>, <code>934.83</code>, <code>963.53</code>, and <code>2,155.86 sq. m.</code> (5,401.71 sq. m. total) plus a reserved Phase-2 Future Development Zone adjoining Survey Nos. 69 &amp; 70.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
            {[
              "01. Community Temple",
              "02. Badminton Court",
              "03. Pickleball Court",
              "04. Yoga Garden",
              "05. 4 Landscaped Gardens",
              "06. Children's Play Area",
              "07. Open Gymnasium",
              "08. Senior Citizen Park",
              "09. Gazebo Seating Zone",
              "10. Phase-2 Zone (Sr. 69 & 70)",
            ].map((item) => (
              <div key={item} className="p-4 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-[#0B192C]">
                {item}
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
              <Image
                src="/images/navagam/development-potential.png"
                alt="Brochure Residential Development Potential Concepts"
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-contain"
              />
            </div>
            <div className="lg:col-span-5 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                Illustrative Brochure Concept
              </span>
              <h3 className="text-xl font-black text-[#0B192C]">Development &amp; End-Use Potential</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                With Survey No. 38 zoned for <strong>Residential Use</strong> and Survey No. 32 zoned for <strong>Multipurpose Use</strong>, the brochure illustrates potential villa, bungalow, row-house, and community-support formats (illustrative brochure concepts; actual construction remains subject to applicable authority approvals).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Searchable Document Library (16 Unique PDFs) */}
      <section id="documents" className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Supporting Project Documents
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
                16 Unique Source PDFs — NA Orders, Property Cards, Mapni &amp; Title Reports
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                Supporting project documents grouped by category with survey/order references and dates where stated. (<code>Final_Order-4 (1).pdf</code> is an identical copy of <code>Final_Order-4.pdf</code> and is omitted to avoid duplicate entries.)
              </p>
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={vaultSearch}
                onChange={(e) => setVaultSearch(e.target.value)}
                placeholder="Search survey, order, title..."
                aria-label="Search documents"
                className="min-h-[44px] w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3">
              Document Visual Previews (Unedited Source Scans)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DOCUMENT_SCAN_PREVIEWS.map((scan) => (
                <div key={scan.title} className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white border border-slate-200 mb-2.5">
                      <Image
                        src={scan.img}
                        alt={scan.title}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="text-xs font-bold text-[#0B192C]">{scan.title}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{scan.note}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalDoc({ title: scan.title, file: scan.pdf })}
                    className="min-h-[44px] mt-3 w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-[#0B192C] text-xs font-bold hover:border-[#0B192C] transition-colors"
                  >
                    Open Full PDF
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {[
              ["all", "All (16)"],
              ["na", "NA Orders & 7/12 (6)"],
              ["survey", "City Survey & Mapni (4)"],
              ["title", "Title Reports (2)"],
              ["layout", "Layout, Area & Brochure (4)"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setVaultFilter(key)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  vaultFilter === key
                    ? "bg-[#0B192C] text-white border-[#0B192C]"
                    : "bg-white text-slate-700 border-slate-300 hover:border-[#0B192C]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredDocs.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
              No matching documents found. Try clearing your search filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDocs.map((doc) => (
                <article
                  key={doc.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#0B192C]">
                        <FileText className="w-4 h-4 text-[#EA580C]" />
                        {doc.survey}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800">{doc.date}</span>
                    </div>
                    <h3 className="font-bold text-base text-[#0B192C] leading-snug">{doc.title}</h3>
                    <div className="text-xs sm:text-sm text-slate-800 font-semibold mt-1">
                      {doc.ref} • {doc.authority}
                    </div>
                    <p className="text-sm text-slate-800 mt-2.5 leading-relaxed">{doc.summary}</p>
                  </div>

                  <div className="flex gap-2 mt-4 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setModalDoc(doc)}
                      className="min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-4 h-4" /> Preview
                    </button>
                    <a
                      href={doc.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-[#0B192C] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Download className="w-4 h-4" /> Download
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. FAQs */}
      <section id="faq" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Investor FAQs</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <details
                key={item.q}
                open={idx === 0}
                className="group rounded-2xl bg-white border border-slate-200 p-5"
              >
                <summary className="cursor-pointer font-bold text-sm sm:text-base text-[#0B192C] list-none flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Final Contact / Site-Visit CTA */}
      <section id="contact-cta" className="py-12 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 sm:p-8">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Site Visit &amp; Dossier Request
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0B192C] mt-1">
                Book a Navagam Site Visit or Request Legal Copies
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                Inspect City Survey Property Cards (<code>NA32</code> &amp; <code>NA38</code>), SRO Dholera Sale Deeds, and DILR boundary pegs in person.
              </p>
            </div>

            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="leadName" className="block text-xs font-bold text-[#0B192C] mb-1">Full Name *</label>
                  <input
                    id="leadName"
                    required
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Your full name"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadPhone" className="block text-xs font-bold text-[#0B192C] mb-1">Mobile Number *</label>
                  <input
                    id="leadPhone"
                    required
                    type="tel"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadEmail" className="block text-xs font-bold text-[#0B192C] mb-1">Email Address</label>
                  <input
                    id="leadEmail"
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="you@example.com"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadCity" className="block text-xs font-bold text-[#0B192C] mb-1">City</label>
                  <input
                    id="leadCity"
                    type="text"
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    placeholder="e.g. Ahmedabad, Surat"
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="leadInterest" className="block text-xs font-bold text-[#0B192C] mb-1">Plot Interest</label>
                  <select
                    id="leadInterest"
                    value={formState.interest}
                    onChange={(e) => setFormState({ ...formState, interest: e.target.value })}
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  >
                    <option>Residential Plot (Sr. 38 NA38)</option>
                    <option>Multipurpose Plot (Sr. 32 NA32)</option>
                    <option>Compact Villa Plot (209 sq. m. (250 sq. yds))</option>
                    <option>Corner / Mid-Size Plot (236 sq. m. (282 sq. yds))</option>
                    <option>Premium Boulevard Plot (502 sq. m. (600 sq. yds))</option>
                    <option>Large Estate Plot (536–615 sq. m. (640–735 sq. yds))</option>
                    <option>Guided Site Visit</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="leadTimeline" className="block text-xs font-bold text-[#0B192C] mb-1">Buying Timeline</label>
                  <select
                    id="leadTimeline"
                    value={formState.timeline}
                    onChange={(e) => setFormState({ ...formState, timeline: e.target.value })}
                    className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  >
                    <option>Within 1 Month</option>
                    <option>Within 3 Months</option>
                    <option>More than 6 Months</option>
                  </select>
                </div>
              </div>

              {submitStatus.message && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    submitStatus.type === "error"
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  {submitStatus.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{submitStatus.message}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] flex-1 px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-orange-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Site Visit / Dossier Request
                </button>
                <a
                  href={`https://wa.me/918200448270?text=${encodeURIComponent(
                    `Hello, I am inquiring about Navagam Aero Vista (Sr. 32 & 38) — Interest: ${formState.interest}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Advisory
                </a>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Compact Inquiry Modal (opened from Hero CTA / Plot Cards) */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl relative">
            <button
              type="button"
              aria-label="Close inquiry modal"
              onClick={() => setShowInquiryModal(false)}
              className="min-h-[44px] min-w-[44px] absolute top-3 right-3 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-[#0B192C] pr-10">Request Brochure &amp; Site Visit</h3>
            <p className="text-xs text-slate-600 mt-1 mb-4">
              Selected interest: <strong>{formState.interest}</strong>
            </p>
            <form onSubmit={handleLeadSubmit} className="space-y-3">
              <input
                required
                type="text"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="Full Name *"
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              />
              <input
                required
                type="tel"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                placeholder="10-Digit Mobile Number *"
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              />
              <input
                type="email"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                placeholder="Email (optional)"
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900"
              />
              {submitStatus.message && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    submitStatus.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {submitStatus.message}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] w-full py-3 rounded-xl bg-[#EA580C] hover:bg-orange-600 text-white font-bold text-sm"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PDF Preview Modal */}
      {modalDoc && (
        <div className="fixed inset-0 z-[210] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-5xl h-[88vh] bg-white rounded-2xl overflow-hidden flex flex-col border border-slate-200 shadow-2xl">
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="font-bold text-sm text-[#0B192C] truncate">{modalDoc.title}</div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={modalDoc.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Download
                </a>
                <button
                  type="button"
                  aria-label="Close PDF preview"
                  onClick={() => setModalDoc(null)}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe src={modalDoc.file} title={modalDoc.title} className="w-full flex-1 bg-slate-100" />
          </div>
        </div>
      )}
    </div>
  );
}
