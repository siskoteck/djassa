import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { COMMUNES_ABIDJAN } from "@/lib/constantes";
import { AnnonceCard } from "@/components/annonces/AnnonceCard";
import type { Annonce, Categorie } from "@/lib/types";

const SITE_URL = "https://" + "djassa-xi" + ".vercel.app";

function slugifier(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function resoudreMarcheSlug(slug: string): Promise<{
  categorie: Categorie;
  commune: string;
  toutesCategories: Categorie[];
} | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  const sb = createClient(url, key);
  const { data: cats } = await sb.from("categories").select("id, nom, icone").order("id");
  const toutesCategories = (cats as Categorie[]) || [];

  for (const cat of toutesCategories) {
    const sc = slugifier(cat.nom);
    for (const comm of COMMUNES_ABIDJAN) {
      if (comm.startsWith("Hors Abidjan")) continue;
      if (`${sc}-${slugifier(comm)}` === slug) {
        return { categorie: cat, commune: comm, toutesCategories };
      }
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const info = await resoudreMarcheSlug(slug);

  if (!info) {
    return {
      metadataBase: new URL(SITE_URL),
      title: "Catégorie introuvable | DJASSA Abidjan",
    };
  }

  const titre = `${info.categorie.nom} à ${info.commune} (Abidjan) — Achat & Vente | DJASSA`;
  const desc = `Achetez ou vendez dans la catégorie ${info.categorie.nom} à ${info.commune}, Abidjan. Annonces vérifiées en FCFA et contact direct sur WhatsApp avec DJASSA.`;

  return {
    metadataBase: new URL(SITE_URL),
    title: titre,
    description: desc,
    alternates: { canonical: `${SITE_URL}/marche/${slug}` },
    openGraph: {
      title: titre,
      description: desc,
      url: `${SITE_URL}/marche/${slug}`,
      siteName: "DJASSA Abidjan",
      locale: "fr_CI",
      type: "website",
    },
  };
}

export default async function MarcheCommunePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const info = await resoudreMarcheSlug(slug);

  if (!info) {
    notFound();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!;
  const sb = createClient(url, key);

  const { data } = await sb
    .from("annonces")
    .select("*")
    .eq("categorie_id", info.categorie.id)
    .order("boost", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(48);

  const toutesAnnonces = (data as Annonce[]) || [];
  const annoncesCommune = toutesAnnonces.filter(
    (a) => (a.commune || "").toLowerCase() === info.commune.toLowerCase()
  );
  const autresAbidjan = toutesAnnonces.filter(
    (a) => (a.commune || "").toLowerCase() !== info.commune.toLowerCase()
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-h-[85vh]">
      <div className="space-y-3">
        <Link
          href="/annonces"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-emerald-700"
        >
          ← Toutes les annonces à Abidjan
        </Link>

        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full">
              {info.categorie.nom}
            </span>
            <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
              📍 {info.commune}, Abidjan
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            {info.categorie.nom} à {info.commune} (Abidjan)
          </h1>
          <p className="text-sm text-gray-600 max-w-3xl leading-relaxed">
            Découvrez les meilleures offres <strong>{info.categorie.nom}</strong> disponibles à{" "}
            <strong>{info.commune}</strong> sur <strong>DJASSA Abidjan</strong>. Comparez les prix en FCFA et discutez directement avec les vendeurs sur WhatsApp.
          </p>
        </div>
      </div>

      {annoncesCommune.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-lg font-black text-gray-900">
            {annoncesCommune.length} annonce(s) {info.categorie.nom} à {info.commune}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {annoncesCommune.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        </section>
      ) : (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-gray-700">
            Aucune annonce <strong>{info.categorie.nom}</strong> publiée à <strong>{info.commune}</strong> pour le moment. Soyez le premier à vendre ici !
          </p>
          <Link
            href="/publier"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shrink-0 transition"
          >
            + Publier une annonce gratuite
          </Link>
        </div>
      )}

      {autresAbidjan.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base sm:text-lg font-black text-gray-900">
            Autres offres {info.categorie.nom} à Abidjan
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {autresAbidjan.slice(0, 12).map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        </section>
      )}

      <section className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
        <h2 className="text-sm font-black text-gray-900">
          Explorer {info.categorie.nom} dans les autres communes d&apos;Abidjan
        </h2>
        <div className="flex flex-wrap gap-2">
          {COMMUNES_ABIDJAN.filter((c) => !c.startsWith("Hors Abidjan") && c !== info.commune).map((c) => (
            <Link
              key={c}
              href={`/marche/${slugifier(info.categorie.nom)}-${slugifier(c)}`}
              className="text-xs font-semibold bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 border border-gray-200 px-3 py-1.5 rounded-full transition"
            >
              {info.categorie.nom} à {c}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}