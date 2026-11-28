import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const SITE_URL = "https://vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routesStatiques: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/annonces`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/publier`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/mentions-legales`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/confidentialite`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/cgu`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return routesStatiques;

  const sb = createClient(url, key);
  const { data } = await sb
    .from("annonces")
    .select("id, created_at")
    .or("statut.eq.active,statut.is.null")
    .order("created_at", { ascending: false })
    .limit(500);

  const routesAnnonces: MetadataRoute.Sitemap = (data || []).map((a) => ({
    url: `${SITE_URL}/annonces/${a.id}`,
    lastModified: a.created_at ? new Date(a.created_at) : new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...routesStatiques, ...routesAnnonces];
}