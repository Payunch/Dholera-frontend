import Link from "next/link";
import { siteConfig } from "@/config/site";
import { HomeClient } from "./HomeClient";
import { Translate } from "@/components/i18n/Translate";
import { getUpdates } from "@/features/updates/api";
import { cookies } from "next/headers";

export const metadata = {
  title: "Dholera Smart City Plots for Sale: TP Rates 2027",
  description: "Buy verified residential and commercial plots in Dholera SIR. Check 2027 price per sq yard, TP1 & TP2 town planning maps, Collector NA titles, and site visits.",
  keywords: [
    "Dholera Smart City plots for sale",
    "Dholera SIR plot price 2027",
    "Dholera residential plots per sq yard",
    "Dholera TP1 TP2 land rates",
    "Tata semiconductor Dholera plots",
    "Dholera TP maps PDF download",
    "Buy plot in Dholera SIR",
    "Dholera investment guide"
  ],
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    title: "Dholera Smart City Plots for Sale: TP Rates 2027",
    description: "Buy verified residential and commercial plots in Dholera SIR. Check 2027 price per sq yard, TP1 & TP2 town planning maps, Collector NA titles, and site visits.",
    url: siteConfig.url,
    type: "website",
  }
};

export default async function HomePage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const cookieStore = await cookies();
  const lang = resolvedSearchParams?.explicitLang || cookieStore.get('NEXT_LOCALE')?.value || cookieStore.get('preferred_language')?.value || 'en';
  
  let recentUpdates = [];
  try {
    const allUpdates = await getUpdates(undefined, lang);
    recentUpdates = allUpdates.slice(0, 6).map((post) => ({
      ...post,
      content: typeof post.content === 'string' ? post.content.slice(0, 600) : '',
      content_gu: typeof post.content_gu === 'string' ? post.content_gu.slice(0, 600) : '',
      content_hi: typeof post.content_hi === 'string' ? post.content_hi.slice(0, 600) : '',
    })); // slim excerpts for homepage SSR payload
  } catch (err) {
    console.error("Failed to fetch recent updates for homepage:", err);
  }

  return (
    <div className="flex flex-col space-y-20 pb-20">
      <HomeClient recentUpdates={recentUpdates} />

      <section className="mx-auto w-full max-w-6xl px-6 py-12">
        <h2 className="mb-5 text-3xl font-black text-slate-900 dark:text-white"><Translate id="about_dholera_platform" /></h2>
        <p className="max-w-4xl text-base leading-8 text-slate-600 dark:text-slate-300">
          <Translate id="seo_desc_1" />
        </p>
        <ul className="mt-6 grid gap-3 text-slate-700 dark:text-slate-300 sm:grid-cols-2">
          <li><Translate id="verified_maps" /></li>
          <li><Translate id="realtime_updates" /></li>
          <li><Translate id="fee_calculator" /></li>
          <li><Translate id="compliance_verification" /></li>
        </ul>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/projects" className="inline-flex items-center rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
            <Translate id="view_verified_projects" fallback="View Verified Projects" />
          </Link>
          <Link href="/investment-guide" className="inline-flex items-center rounded-xl border-2 border-slate-200 px-6 py-3 font-semibold text-slate-900 transition-colors hover:border-slate-300 dark:border-slate-800 dark:text-white dark:hover:border-slate-700">
            <Translate id="read_investment_guide" fallback="Read the Investment Guide" />
          </Link>
        </div>
      </section>
    </div>
  );
}
