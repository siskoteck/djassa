import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { COMMUNES_ABIDJAN } from "@/lib/constantes";

const SITE_URL = "https://" + "djassa-xi" + ".vercel.app";

function slugifier(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const maintenant = new Date();
  const routesStatiques: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: maintenant, changeFrequency: "hourly", priority: 1.0 },
    { url: `${SITE_URL}/annonces`, lastModified: maintenant, changeFrequency: "hourly", priority: 0.95 },
    { url: `${SITE_URL}/publier`, lastModified: maintenant, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/contact`, lastModified: maintenant, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/mentions-legales`, lastModified: maintenant, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/confidentialite`, lastModified: maintenant, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/cgu`, lastModified: maintenant, changeFrequency: "monthly", priority: 0.3 },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return routesStatiques;

  const sb = createClient(url, key);

  const [resCats, resAnnonces] = await Promise.all([
    sb.from("categories").select("id, nom").order("id"),
    sb
      .from("annonces")
      .select("id, created_at").eq("statut", "active")
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);

  const routesMarcheLocales: MetadataRoute.Sitemap = [];
  for (const cat of resCats.data || []) {
    const sc = slugifier(cat.nom);
    for (const comm of COMMUNES_ABIDJAN) {
      if (comm.startsWith("Hors Abidjan")) continue;
      routesMarcheLocales.push({
        url: `${SITE_URL}/marche/${sc}-${slugifier(comm)}`,
        lastModified: maintenant,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  const routesAnnonces: MetadataRoute.Sitemap = (resAnnonces.data || []).map((ann) => ({
    url: `${SITE_URL}/annonces/${ann.id}`,
    lastModified: ann.created_at ? new Date(ann.created_at) : maintenant,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  return [...routesStatiques, ...routesMarcheLocales, ...routesAnnonces];
}