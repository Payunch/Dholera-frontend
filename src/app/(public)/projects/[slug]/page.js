import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/features/projects/api";
import { ProjectDetailClient } from "./ProjectDetailClient";

export const dynamic = "force-dynamic";

function resolveProjectImage(image) {
  if (!image) return "/images/dholera-smart-city-residential-tp-2026.jpg";
  if (image.startsWith("http") || image.startsWith("/")) return image;
  return `/images/${image}`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found | DholeraPlatform",
    };
  }

  const isVerified = project.verificationStatus === "verified";
  const imageUrl = resolveProjectImage(project.image);
  const statusPhrase = isVerified
    ? "Verified Dholera project"
    : "Unverified listing (pending independent legal and price verification)";
  const description = `${project.name} in ${project.location || "Dholera SIR"} — ${statusPhrase}. ${project.offering || ""} RERA status: ${project.reraStatus || "Pending Verification"}.`.trim();

  return {
    title: `${project.name} | Dholera Project Matrix`,
    description: description.slice(0, 160),
    alternates: {
      canonical: `https://www.dholeraplatform.com/projects/${project.slug}`,
      languages: {
        en: `https://www.dholeraplatform.com/projects/${project.slug}`,
        gu: `https://www.dholeraplatform.com/gu/projects/${project.slug}`,
        hi: `https://www.dholeraplatform.com/hi/projects/${project.slug}`,
        "x-default": `https://www.dholeraplatform.com/projects/${project.slug}`,
      },
    },
    openGraph: {
      title: `${project.name} | Dholera Projects`,
      description: description.slice(0, 160),
      images: [{ url: imageUrl }],
    },
    twitter: {
      card: "summary_large_image",
      title: project.name,
      description: description.slice(0, 160),
      images: [imageUrl],
    },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const imageUrl = resolveProjectImage(project.image);
  const fullImageUrl = imageUrl.startsWith("http")
    ? imageUrl
    : `https://www.dholeraplatform.com${imageUrl}`;

  const hasVerifiedPrice =
    project.verificationStatus === "verified" &&
    Number(project.priceMin) > 0;

  const listingSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: project.name,
    description: `${project.name} in ${project.location || "Dholera SIR"}. ${project.offering || ""}`.trim(),
    url: `https://www.dholeraplatform.com/projects/${project.slug}`,
    image: fullImageUrl,
    category: project.category,
    ...(hasVerifiedPrice
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: Number(project.priceMin),
            ...(Number(project.priceMax) > 0
              ? { highPrice: Number(project.priceMax) }
              : {}),
            seller: {
              "@type": "RealEstateAgent",
              name: "Dholera Platform",
              telephone: "+91-8200448270",
              url: "https://www.dholeraplatform.com",
            },
          },
        }
      : {}),
    about: {
      "@type": "Place",
      name: `${project.name} Site`,
      address: {
        "@type": "PostalAddress",
        addressLocality: project.location || "Dholera SIR",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(listingSchema).replace(/</g, "\\u003c"),
        }}
      />
      <ProjectDetailClient project={project} />
    </>
  );
}
