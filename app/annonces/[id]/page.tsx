import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/siteUrl";
import DetailAnnonceDjassaClient from "@/components/annonces/DetailAnnonceDjassaClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    SUPABASE_PUBLIC_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return { title: "Annonce sur DJASSA Abidjan" };
  }

  const sb = createClient(url, key);
  const { data: annonce } = await sb
    .from("annonces")
    .select("titre, description, prix, commune, photos")
    .eq("id", id)
    .maybeSingle();

  if (!annonce) {
    return { title: "Annonce introuvable | DJASSA Abidjan" };
  }

  const prixTexte =
    typeof annonce.prix === "number" && annonce.prix > 0
      ? `${annonce.prix.toLocaleString("fr-FR")} FCFA`
      : "Prix à débattre";
  const titreOg = `${annonce.titre} — ${prixTexte} (${annonce.commune || "Abidjan"})`;
  const descOg =
    (annonce.description || "").slice(0, 155) ||
    `Bonne affaire à ${annonce.commune || "Abidjan"} sur DJASSA. Contact WhatsApp direct.`;

  const photos = Array.isArray(annonce.photos) ? annonce.photos : [];
  const imageOg = photos[0] || (Array.isArray(annonce.photos) ? annonce.photos[0] : null) || `${SITE_URL}/icon`;

  return {
    title: `${titreOg} | DJASSA Abidjan`,
    description: descOg,
    openGraph: {
      title: titreOg,
      description: descOg,
      url: `${SITE_URL}/annonces/${id}`,
      siteName: "DJASSA Abidjan",
      images: [{ url: imageOg, width: 1200, height: 630, alt: annonce.titre }],
      locale: "fr_CI",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: titreOg,
      description: descOg,
      images: [imageOg],
    },
  };
}

export default function DetailAnnonceDjassaPage() {
  return <DetailAnnonceDjassaClient />;
}