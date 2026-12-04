import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/siteUrl";

const DATE_REFERENCE = new Date("2026-04-01T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routesStatiques: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: DATE_REFERENCE, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/annonces`, lastModified: DATE_REFERENCE, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/publier`, lastModified: DATE_REFERENCE, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: DATE_REFERENCE, changeFrequency: "monthly", priority: 0.5 },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = SUPABASE_PUBLIC_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return routesStatiques;

  const sb = createClient(url, key);
  const { data: annonces } = await sb
    .from("annonces")
    .select("id, created_at")
    .or("statut.eq.active,statut.is.null")
    .order("created_at", { ascending: false })
    .limit(500);

  const routesAnnonces: MetadataRoute.Sitemap = (annonces || []).map((a) => ({
    url: `${SITE_URL}/annonces/${a.id}`,
    lastModified: a.created_at ? new Date(a.created_at) : DATE_REFERENCE,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...routesStatiques, ...routesAnnonces];
}