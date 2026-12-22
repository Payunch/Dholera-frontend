import { getUpdates } from "@/features/updates/api";
import { siteConfig } from "@/config/site";
import { getBlogPath, getBlogSlug } from "@/lib/blogSlug";

export const dynamic = "force-dynamic";

const publicRoutes = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/about-us", changeFrequency: "monthly", priority: 0.7 },
  { path: "/airport", changeFrequency: "weekly", priority: 0.8 },
  { path: "/author/naresh-gohel", changeFrequency: "monthly", priority: 0.6 },
  { path: "/blogs", changeFrequency: "daily", priority: 0.9 },
  { path: "/hi/blogs", changeFrequency: "daily", priority: 0.8 },
  { path: "/gu/blogs", changeFrequency: "daily", priority: 0.8 },
  { path: "/blogs/dholera-sir-ultimate-investment-destination-2026", lastModified: new Date("2026-07-10"), changeFrequency: "monthly", priority: 0.7 },
  { path: "/clearance-engine", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/download", changeFrequency: "monthly", priority: 0.5 },
  { path: "/editorial-policy", changeFrequency: "monthly", priority: 0.5 },
  { path: "/government-schemes", changeFrequency: "weekly", priority: 0.8 },
  { path: "/infrastructure", changeFrequency: "weekly", priority: 0.8 },
  { path: "/investment-guide", changeFrequency: "weekly", priority: 0.9 },
  { path: "/navagam_project", lastModified: new Date("2026-12-02"), changeFrequency: "weekly", priority: 0.9 },
  { path: "/smart-city", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tp-maps", changeFrequency: "weekly", priority: 0.9 },
  { path: "/travel-lifestyle", changeFrequency: "weekly", priority: 0.7 },
];

export default async function sitemap() {
  let updates = [];

  try {
    updates = await getUpdates();
  } catch (error) {
    console.error("Failed to fetch blog entries for sitemap", error);
  }

  const staticEntries = publicRoutes.map(({ path, ...seo }) => ({
    url: `${siteConfig.url}${path}`,
    ...seo,
  }));

  const blogEntries = [];
  for (const update of updates) {
    if (!update?.id) continue;
    const lastModified = new Date(update.updatedAt || update.publishedAt || update.createdAt || Date.now());
    const slug = getBlogSlug(update);

    blogEntries.push({
      url: `${siteConfig.url}${getBlogPath(update)}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    });

    if (update.title_gu && update.content_gu && slug) {
      blogEntries.push({
        url: `${siteConfig.url}/gu/blogs/${slug}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.65,
      });
    }

    if (update.title_hi && update.content_hi && slug) {
      blogEntries.push({
        url: `${siteConfig.url}/hi/blogs/${slug}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.65,
      });
    }
  }

  return [...staticEntries, ...blogEntries];
}
