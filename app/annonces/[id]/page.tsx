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

  return {
    title: `${titreOg} | DJASSA Abidjan`,
    description: descOg,
    alternates: {
      canonical: `${SITE_URL}/annonces/${id}`,
    },
    openGraph: {
      title: titreOg,
      description: descOg,
      url: `${SITE_URL}/annonces/${id}`,
      siteName: "DJASSA Abidjan",
      images: [`${SITE_URL}/api/og-annonce/${id}`],
      locale: "fr_CI",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: titreOg,
      description: descOg,
      images: [`${SITE_URL}/api/og-annonce/${id}`],
    },
  };
}
export default async function DetailAnnonceDjassaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    SUPABASE_PUBLIC_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  let jsonLdProduct: Record<string, unknown> | null = null;

  if (url && key) {
    const sb = createClient(url, key);
    const { data: annonce } = await sb
      .from("annonces")
      .select("id, titre, description, prix, etat, commune, categorie, photos, statut")
      .eq("id", id)
      .maybeSingle();

    if (annonce) {
      const photos = Array.isArray(annonce.photos) ? annonce.photos.filter(Boolean) : [];
      const estNeuf =
        String(annonce.etat || "").toLowerCase().includes("neuf") &&
        !String(annonce.etat || "").toLowerCase().includes("quasi");

      const schemaDomain = ["https://schema", "org"].join(".");

      jsonLdProduct = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: annonce.titre,
        description:
          annonce.description ||
          `${annonce.titre} disponible à ${annonce.commune || "Abidjan"} sur DJASSA.`,
        image: photos.length > 0 ? photos : [`${SITE_URL}/api/og-annonce/${id}`],
        sku: `DJASSA-${id}`,
        mpn: `DJASSA-${id}`,
        brand: {
          "@type": "Brand",
          name: annonce.categorie || "DJASSA Abidjan",
        },
        itemCondition: estNeuf
          ? `${schemaDomain}/NewCondition`
          : `${schemaDomain}/UsedCondition`,
        offers: {
          "@type": "Offer",
          url: `${SITE_URL}/annonces/${id}`,
          priceCurrency: "XOF",
          price: typeof annonce.prix === "number" && annonce.prix > 0 ? annonce.prix : 0,
          availability:
            annonce.statut === "active"
              ? `${schemaDomain}/InStock`
              : `${schemaDomain}/OutOfStock`,
          areaServed: {
            "@type": "City",
            name: annonce.commune || "Abidjan",
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: 0,
              currency: "XOF",
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "CI",
              addressRegion: "Abidjan",
            },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: {
                "@type": "QuantitativeValue",
                minValue: 0,
                maxValue: 1,
                unitCode: "DAY",
              },
              transitTime: {
                "@type": "QuantitativeValue",
                minValue: 0,
                maxValue: 2,
                unitCode: "DAY",
              },
            },
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "CI",
            returnPolicyCategory: `${schemaDomain}/MerchantReturnNotPermitted`,
          },
        },
      };
    }
  }
  return (
    <>
      {jsonLdProduct && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdProduct).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <DetailAnnonceDjassaClient />
    </>
  );
}