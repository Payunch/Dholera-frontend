import React from "react";
import Script from "next/script";

export default function OrganizationSchema() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dholeraplatform.com";

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Dholera Platform",
    url: siteUrl,
    logo: `${siteUrl}/icon.png`,
    sameAs: [
      "https://www.facebook.com/dholeraplatform",
      "https://twitter.com/dholeraplatform",
      "https://www.instagram.com/dholeraplatform",
      "https://www.youtube.com/@dholeraplatform",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-82004-48270",
      contactType: "customer service",
      email: "gohelnaresh7707@gmail.com",
      areaServed: "IN",
      availableLanguage: ["en", "hi", "gu"],
    },
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Dholera Platform",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/blogs?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <Script
        id="organization-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }}
      />
      <Script
        id="website-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
