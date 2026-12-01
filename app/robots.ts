import type { MetadataRoute } from "next";

const BASE_URL = "https://aptro.vercel.app";

const PRIVATE_PATHS = [
  "/api/",
  "/dashboard/",
  "/admin/",
  "/settings/",
  "/login",
  "/signup",
  "/business/",
  "/partner/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      // Explicit AI Search & Generative Engine Crawlers (AIO / GEO)
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "Google-Extended",
          "ClaudeBot",
          "Applebot-Extended",
        ],
        allow: [
          "/",
          "/features",
          "/solutions",
          "/pricing",
          "/download",
          "/resources",
          "/join",
          "/docs",
          "/about",
        ],
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}