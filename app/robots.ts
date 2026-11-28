import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/annonces", "/annonces/", "/mentions-legales", "/confidentialite", "/cgu", "/contact"],
        disallow: ["/admin", "/mon-compte", "/mon-profil", "/mes-annonces", "/api/", "/auth/"],
      },
    ],
    sitemap: "https://vercel.app",
    host: "https://vercel.app",
  };
}