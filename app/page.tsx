import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";
import { createClient } from "@supabase/supabase-js";
import { HomeDjassaClient } from "@/components/home/HomeDjassaClient";
import type { Annonce, Categorie } from "@/lib/types";

export const revalidate = 30;

async function chargerDonneesAccueil(): Promise<{
  categories: Categorie[];
  annonces: Annonce[];
  totalAnnonces: number;
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    SUPABASE_PUBLIC_KEY;

  if (!url || !key) {
    return { categories: [], annonces: [], totalAnnonces: 0 };
  }

  const sb = createClient(url, key);
  const [resCat, resAnn] = await Promise.all([
    sb.from("categories").select("id, nom, icone").order("id"),
    sb
      .from("annonces")
      .select("*", { count: "exact" })
      .or("statut.eq.active,statut.is.null")
      .order("booste", { ascending: false })
      .order("created_at", { ascending: false })
      .range(0, 35),
  ]);

  const liste = (resAnn.data as Annonce[]) || [];
  return {
    categories: (resCat.data as Categorie[]) || [],
    annonces: liste,
    totalAnnonces: typeof resAnn.count === "number" ? resAnn.count : liste.length,
  };
}

export default async function HomeDjassaPage() {
  const { categories, annonces, totalAnnonces } = await chargerDonneesAccueil();
  return (
    <>
      <div id="djassa-seo-ssr" className="sr-only">
        <h1>Le vrai djassa d&apos;Abidjan — Achetez et vendez sans palabres en Côte d&apos;Ivoire</h1>
        <p>Petites annonces gratuites sans commission à Treichville, Cocody, Yopougon, Marcory, Plateau, Koumassi, Abobo, Port-Bouët, Adjamé et Bingerville.</p>
        <ul>
          {categories.map((cat) => (
            <li key={cat.id}>{cat.nom} à Abidjan</li>
          ))}
        </ul>
        <ul>
          {annonces.map((a) => (
            <li key={a.id}>
              <a href={`/annonces/${a.id}`}>
                {a.titre} — {a.prix ? `${a.prix} FCFA` : "Prix à débattre"} ({a.commune || "Abidjan"})
              </a>
            </li>
          ))}
        </ul>
      </div>
      <HomeDjassaClient
      categoriesInitiales={categories}
      annoncesInitiales={annonces}
      totalAnnonces={totalAnnonces}
      />
    </>
  );
}