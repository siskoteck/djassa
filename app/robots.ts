import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/annonces", "/annonces/", "/marche/", "/mentions-legales", "/confidentialite", "/cgu", "/contact"],
        disallow: ["/admin", "/mon-compte", "/mon-profil", "/mes-annonces", "/api/", "/auth/"],
      },
    ],
    sitemap: "https://djassa-xi.vercel.app/sitemap.xml",
    host: "https://djassa-xi.vercel.app",
  };
}