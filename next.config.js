const apiBase =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.dholeraplatform.com/api";
const apkVersion = process.env.NEXT_PUBLIC_APK_VERSION || "1.0.3+6";
const apkFileVersion = apkVersion.replace(/\+/g, "-");

let apiHostname = "api.dholeraplatform.com";
try {
  apiHostname = new URL(apiBase).hostname || apiHostname;
} catch {
  // Keep default hostname when env value is malformed.
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com https://www.googletagmanager.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com https://www.clarity.ms https://scripts.clarity.ms https://connect.facebook.net https://apis.google.com https://www.gstatic.com https://www.google.com https://unpkg.com",
              "worker-src 'self' blob: https://unpkg.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https://res.cloudinary.com https://*.unsplash.com https://www.google-analytics.com https://www.googletagmanager.com https://googleads.g.doubleclick.net https://ad.doubleclick.net https://*.doubleclick.net https://www.google.com https://www.google.co.in https://www.facebook.com https://c.clarity.ms https://c.bing.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://api.dholeraplatform.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "connect-src 'self' blob: https://unpkg.com https://api.dholeraplatform.com wss://api.dholeraplatform.com http://localhost:3001 ws://localhost:3001 https://www.google.com https://ad.doubleclick.net https://*.doubleclick.net https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com https://www.clarity.ms https://*.clarity.ms https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firebaseinstallations.googleapis.com https://fcmregistrations.googleapis.com https://fcm.googleapis.com https://content-firebaseappcheck.googleapis.com https://res.cloudinary.com",
              "frame-src 'self' https://res.cloudinary.com https://www.google.com https://maps.google.com https://www.googletagmanager.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.firebaseapp.com https://www.youtube.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/:lang(hi|gu)/:path*",
        destination: "/:path*?explicitLang=:lang",
      },
      {
        source: "/:lang(hi|gu)",
        destination: "/?explicitLang=:lang",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "dholeraplatform.com",
          },
        ],
        destination: "https://www.dholeraplatform.com/:path*",
        permanent: true,
      },
      {
        source: "/projects",
        destination: "/navagam_project",
        permanent: false,
      },
      {
        source: "/downloads/dholera-1.0.2-3.apk",
        destination: "/downloads/dholera.apk",
        permanent: false,
      },
      {
        source: "/downloads/dholera-1.0.2-4.apk",
        destination: "/downloads/dholera.apk",
        permanent: false,
      },
      {
        source: "/downloads/dholera-1.0.2-5.apk",
        destination: "/downloads/dholera.apk",
        permanent: false,
      },
      {
        source: "/thank-you-home",
        destination: "/thank-you/home",
        permanent: true,
      },
      {
        source: "/thank-you-contact",
        destination: "/thank-you/contact",
        permanent: true,
      },
      {
        source: "/updates",
        destination: "/blogs",
        permanent: true,
      },
      {
        source: "/updates/:path*",
        destination: "/blogs/:path*",
        permanent: true,
      },
      {
        source: "/blog",
        destination: "/blogs",
        permanent: true,
      },
      {
        source: "/blog/:path*",
        destination: "/blogs/:path*",
        permanent: true,
      },
      {
        source: "/blogs/dholera-semiconductor-ecosystem",
        destination: "/blogs/dholeras-semiconductor-ecosystem-silicon-valley-of-india",
        permanent: true,
      },

      {
        source: "/professional/clearance-requests",
        destination: "/clearance-engine",
        permanent: true,
      },
      {
        source: "/my-vault",
        destination: "/pdf",
        permanent: true,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/terms",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/about",
        destination: "/about-us",
        permanent: true,
      },
      {
        source: "/about-me",
        destination: "/about-us",
        permanent: true,
      },
      {
        source: "/blogs/ahmedabad-metro-phase-3-cleared-a-major-boost-for-dholera-airport-link",
        destination: "/blogs/ahmedabad-metro-phase-3-pib-clearance-boosting-connectivity-to-dholera-smart-city",
        permanent: true,
      },
      {
        source: "/blogs/ahmedabad-metro-phase-3-gets-pib-clearance-dholera-airport-link-moves-closer",
        destination: "/blogs/ahmedabad-metro-phase-3-pib-clearance-boosting-connectivity-to-dholera-smart-city",
        permanent: true,
      },
      {
        source: "/blogs/western-railway-floats-18901-crore-tender-for-dholera-smart-city",
        destination: "/blogs/western-railway-has-floated-a-massive-1890168-crore-tender",
        permanent: true,
      },
      {
        source: "/blogs/dholera-news-26-november-2026-land-prices-tata-fab-highway-guide",
        destination: "/blogs/dholera-news-1-december-2026-land-prices-tata-fab-expressway",
        permanent: true,
      },
      {
        source: "/blogs/dholera-news-27-november-2026-land-prices-tata-fab-highway-guide",
        destination: "/blogs/dholera-news-1-december-2026-land-prices-tata-fab-expressway",
        permanent: true,
      },
      {
        source: "/blogs/dholera-news-28-november-2026-land-prices-tata-fab-highway-guide",
        destination: "/blogs/dholera-news-1-december-2026-land-prices-tata-fab-expressway",
        permanent: true,
      },
      {
        source: "/blogs/dholera-news-29-november-2026-land-prices-tata-fab-highway-guide",
        destination: "/blogs/dholera-news-1-december-2026-land-prices-tata-fab-expressway",
        permanent: true,
      },
      {
        source: "/:lang(gu|hi)/blogs/dholera-news-(26|27|28|29)-november-2026-land-prices-tata-fab-highway-guide",
        destination: "/:lang/blogs/dholera-news-1-december-2026-land-prices-tata-fab-expressway",
        permanent: true,
      },
      {
        source: "/invest",
        destination: "/investment-guide",
        permanent: true,
      },
      {
        source: "/plots-for-sale",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/leads",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/dholera-sir-smart-city",
        destination: "/smart-city",
        permanent: true,
      },
      {
        source: "/dholera-smart-city-portal",
        destination: "/",
        permanent: true,
      },
      {
        source: "/system",
        destination: "/",
        permanent: true,
      },
      {
        source: "/database",
        destination: "/",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: apiHostname,
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "*.unsplash.com",
      },
    ],
  },
};

module.exports = nextConfig;
