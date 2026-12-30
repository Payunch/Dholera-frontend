import { cookies } from "next/headers";
import { getUpdates } from "@/features/updates/api";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import { siteConfig } from "@/config/site";
import { getBlogSlug } from "@/lib/blogSlug";
import BlogsClient from "./BlogsClient";

export const dynamic = "force-dynamic";

const BLOGS_META = {
  en: {
    title: "Dholera News & Smart City Analysis",
    description:
      "Read verified Dholera SIR infrastructure updates, TP1 & TP2 town planning analysis, semiconductor fab progress news, and land investment intelligence.",
    homeName: "Home",
    blogsName: "Blogs",
    locale: "en_IN",
  },
  hi: {
    title: "धोलेरा समाचार, इन्फ्रास्ट्रक्चर अपडेट और योजना विश्लेषण",
    description:
      "धोलेरा SIR इन्फ्रास्ट्रक्चर प्रगति, TP1 और TP2 टाउन प्लानिंग विश्लेषण, सेमीकंडक्टर फैब अपडेट और सत्यापित भूमि निवेश जानकारी हिंदी में पढ़ें।",
    homeName: "मुख्य पृष्ठ",
    blogsName: "ब्लॉग",
    locale: "hi_IN",
  },
  gu: {
    title: "ધોલેરા સમાચાર, ઇન્ફ્રાસ્ટ્રક્ચર અપડેટ્સ અને આયોજન વિશ્લેષણ",
    description:
      "ધોલેરા SIR ઇન્ફ્રાસ્ટ્રક્ચર પ્રગતિ, TP1 અને TP2 ટાઉન પ્લાનિંગ વિશ્લેષણ, સેમિકન્ડક્ટર ફેબ અપડેટ્સ અને ચકાસાયેલ જમીન રોકાણ માહિતી ગુજરાતીમાં વાંચો.",
    homeName: "મુખ્ય પૃષ્ઠ",
    blogsName: "બ્લોગ્સ",
    locale: "gu_IN",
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

export async function generateMetadata({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const cookieStore = await cookies();
  const lang = resolveLang(resolvedSearchParams?.explicitLang, cookieStore);
  const meta = BLOGS_META[lang] || BLOGS_META.en;
  const canonicalPath = lang === "en" ? "/blogs" : `/${lang}/blogs`;
  const canonicalUrl = `${siteConfig.url}${canonicalPath}`;

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${siteConfig.url}/blogs`,
        hi: `${siteConfig.url}/hi/blogs`,
        gu: `${siteConfig.url}/gu/blogs`,
        "x-default": `${siteConfig.url}/blogs`,
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: meta.locale,
      type: "website",
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: meta.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [siteConfig.ogImage],
    },
  };
}

export default async function BlogsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const cookieStore = await cookies();
  const lang = resolveLang(resolvedSearchParams?.explicitLang, cookieStore);
  const audience = resolvedSearchParams?.audience === "app" ? "app" : undefined;
  const meta = BLOGS_META[lang] || BLOGS_META.en;
  const homePath = lang === "en" ? "/" : `/${lang}`;
  const blogsPath = lang === "en" ? "/blogs" : `/${lang}/blogs`;

  let updates = [];
  let hasError = false;

  try {
    updates = await getUpdates(undefined, lang, audience);
  } catch (error) {
    console.error("Failed to fetch updates:", error);
    try {
      updates = await getUpdates(undefined, undefined, audience);
    } catch (fallbackError) {
      console.error("Fallback fetch also failed:", fallbackError);
      hasError = true;
    }
  }

  const publishedList = Array.isArray(updates) ? updates.slice(0, 20) : [];
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: meta.title,
    description: meta.description,
    url: `${siteConfig.url}${blogsPath}`,
    inLanguage: lang === "gu" ? "gu-IN" : lang === "hi" ? "hi-IN" : "en-IN",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: publishedList.map((post, index) => {
        const slug = getBlogSlug(post);
        const itemPath = lang === "en" ? `/blogs/${slug}` : `/${lang}/blogs/${slug}`;
        const itemUrl = `${siteConfig.url}${itemPath}${audience === "app" || post.isExclusive ? "?audience=app" : ""}`;
        return {
          "@type": "ListItem",
          position: index + 1,
          url: itemUrl,
          name: post.seoTitle || post.title,
          item: {
            "@type": "Article",
            headline: post.seoTitle || post.title,
            url: itemUrl,
            ...(post.publishedAt || post.createdAt
              ? { datePublished: post.publishedAt || post.createdAt }
              : {}),
          },
        };
      }),
    },
  };

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: meta.homeName, path: homePath },
          { name: meta.blogsName, path: blogsPath },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionSchema).replace(/</g, "\\u003c"),
        }}
      />
      <BlogsClient initialUpdates={updates} hasError={hasError} lang={lang} audience={audience} />
    </>
  );
}
