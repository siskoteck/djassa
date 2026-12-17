import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/annonces", "/annonces/", "/cgu", "/confidentialite", "/contact"],
        disallow: ["/admin", "/api/", "/auth/", "/connexion", "/mon-compte", "/mes-annonces", "/favoris", "/publier"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
