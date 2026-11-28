import { createClient } from "@supabase/supabase-js";
import { CatalogueAnnoncesClient } from "@/components/annonces/CatalogueAnnoncesClient";
import type { Annonce, Categorie } from "@/lib/types";

export const revalidate = 60;

async function chargerCatalogueServeur(): Promise<{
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
    sb.from("categories").select("id, nom, icone").order("id"),
    sb
      .from("annonces")
      .select("*")
      .or("statut.eq.active,statut.is.null")
      .order("booste", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(120),
  ]);

  return {
    categories: (resCat.data as Categorie[]) || [],
    annonces: (resAnn.data as Annonce[]) || [],
  };
}

export default async function CatalogueAnnoncesPage() {
  const { categories, annonces } = await chargerCatalogueServeur();
  return (
    <CatalogueAnnoncesClient
      categoriesInitiales={categories}
      annoncesInitiales={annonces}
    />
  );
}