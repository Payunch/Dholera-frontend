import { cookies } from "next/headers";
import { getUpdates } from "@/features/updates/api";
import { selectMarketPriceGuides } from "@/features/updates/guides";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import InfrastructureClient from "./InfrastructureClient";

function resolveLang(searchParamsValue, cookieStore) {
  const raw =
    searchParamsValue ||
    cookieStore.get("NEXT_LOCALE")?.value ||
    cookieStore.get("preferred_lang")?.value ||
    cookieStore.get("preferred_language")?.value ||
    "en";
  return raw === "hi" || raw === "gu" ? raw : "en";
}

export default async function InfrastructurePage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const cookieStore = await cookies();
  const lang = resolveLang(resolvedSearchParams?.explicitLang, cookieStore);

  let updates = [];
  try {
    updates = await getUpdates(undefined, lang);
  } catch (error) {
    console.error("Failed to fetch updates for infrastructure:", error);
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
          { name: "Infrastructure", path: "/infrastructure" },
        ]}
      />
      <InfrastructureClient marketGuides={marketGuides} lang={lang} />
    </>
  );
}
