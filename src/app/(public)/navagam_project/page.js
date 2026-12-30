import { cookies } from "next/headers";
import { getUpdates } from "@/features/updates/api";
import { selectMarketPriceGuides } from "@/features/updates/guides";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import NavagamProjectClient from "./NavagamProjectClient";

export const metadata = {
  title: "Dholera SIR Collector NA Projects & Plotted Developments | Dholera Platform",
  description:
    "Explore Collector NA, Form F, and RERA-verified residential and commercial plots in Dholera SIR near Navagam Airport and Ahmedabad–Dholera Expressway.",
  alternates: { canonical: "https://www.dholeraplatform.com/navagam_project" },
  openGraph: {
    title: "Dholera SIR Collector NA Projects & Plots | Dholera Platform",
    description:
      "Verified Collector NA residential and commercial plots in Dholera SIR with 7/12 title checks and site visits.",
    url: "https://www.dholeraplatform.com/navagam_project",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dholera SIR Collector NA Projects & Plots | Dholera Platform",
    description:
      "Verified Collector NA residential and commercial plots in Dholera SIR with 7/12 title checks.",
  },
};

function resolveLang(searchParamsValue, cookieStore) {
  const raw =
    searchParamsValue ||
    cookieStore.get("NEXT_LOCALE")?.value ||
    cookieStore.get("preferred_lang")?.value ||
    cookieStore.get("preferred_language")?.value ||
    "en";
  return raw === "hi" || raw === "gu" ? raw : "en";
}

export default async function NavagamProjectPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const cookieStore = await cookies();
  const lang = resolveLang(resolvedSearchParams?.explicitLang, cookieStore);

  let updates = [];
  try {
    updates = await getUpdates(undefined, lang);
  } catch (error) {
    console.error("Failed to fetch updates for navagam_project:", error);
    if (lang !== "en") {
      try {
        updates = await getUpdates();
      } catch {
        updates = [];
      }
    }
  }

  const marketGuides = selectMarketPriceGuides(updates, 3, lang);
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Projects", path: "/navagam_project" },
        ]}
      />
      <NavagamProjectClient marketGuides={marketGuides} lang={lang} />
    </>
  );
}
