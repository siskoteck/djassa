import { createClient } from "@supabase/supabase-js";
import { HomeDjassaClient } from "@/components/home/HomeDjassaClient";
import type { Annonce, Categorie } from "@/lib/types";

export const revalidate = 60;

async function chargerDonneesAccueil(): Promise<{
  categories: Categorie[];
  annonces: Annonce[];
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { categories: [], annonces: [] };
  }

  const sb = createClient(url, key);
  const [resCat, resAnn] = await Promise.all([
    sb.from("categories").select("*").order("id"),
    sb
      .from("annonces")
      .select("*")
      .or("statut.eq.active,statut.is.null")
      .order("booste", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(36),
  ]);

  return {
    categories: (resCat.data as Categorie[]) || [],
    annonces: (resAnn.data as Annonce[]) || [],
  };
}

export default async function HomeDjassaPage() {
  const { categories, annonces } = await chargerDonneesAccueil();
  return (
    <HomeDjassaClient
      categoriesInitiales={categories}
      annoncesInitiales={annonces}
    />
  );
}