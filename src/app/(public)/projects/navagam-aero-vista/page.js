import { Cormorant_Garamond } from "next/font/google";
import NavagamAeroVistaClient from "./NavagamAeroVistaClient";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata = {
  title: "Navagam Aero Vista | Luxury NA Plots Near Dholera International Airport",
  description:
    "Explore Navagam Aero Vista by GAIM Park Infra — 61,000 Sq. Yards of Ready NA, Title-Clear residential & multipurpose plots across Survey No. 32 & 38, just 5 minutes from Dholera International Airport.",
  alternates: {
    canonical: "https://www.dholeraplatform.com/projects/navagam-aero-vista",
  },
  openGraph: {
    title: "Navagam Aero Vista | Beyond Ordinary Living in Dholera SIR",
    description:
      "61,000 Sq. Yards • Ready NA • Survey No. 32 & 38 • 140 Planned Plots • 5 Min from Dholera International Airport.",
    images: [{ url: "/images/navagam-aero-vista/hero-villa.jpg" }],
  },
};

export default function NavagamAeroVistaPage() {
  const listingSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: "Navagam Aero Vista (Mangalam Aero Vista)",
    description:
      "61,000 Sq. Yards Ready NA residential and multipurpose plotted development at Village Navagam, Dholera SIR (Survey No. 32 & 38) by GAIM Park Infra.",
    url: "https://www.dholeraplatform.com/projects/navagam-aero-vista",
    image: "https://www.dholeraplatform.com/images/navagam-aero-vista/hero-villa.jpg",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Navagam, Dholera",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingSchema) }}
      />
      <div className={cormorant.variable}>
        <NavagamAeroVistaClient />
      </div>
    </>
  );
}
