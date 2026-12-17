import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://vercel.app";

  const pagesStatiques: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/annonces`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.95 },
    { url: `${baseUrl}/cgu`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/confidentialite`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl || !SUPABASE_PUBLIC_KEY) {
    return pagesStatiques;
  }

  try {
    const supabase = createClient(supabaseUrl, SUPABASE_PUBLIC_KEY);
    const { data: annonces } = await supabase
      .from("annonces")
      .select("id, created_at")
      .eq("statut", "active")
      .order("created_at", { ascending: false })
      .limit(5000);

    const pagesAnnonces: MetadataRoute.Sitemap = (annonces || []).map((a) => ({
      url: `${baseUrl}/annonces/${a.id}`,
      lastModified: a.created_at ? new Date(a.created_at) : new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    }));

    return [...pagesStatiques, ...pagesAnnonces];
  } catch {
    return pagesStatiques;
  }
}
