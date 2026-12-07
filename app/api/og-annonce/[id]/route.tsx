import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";

export const runtime = "edge";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    SUPABASE_PUBLIC_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  let titre = "Bonne affaire sur DJASSA Abidjan";
  let prixTexte = "Contact direct WhatsApp";
  let commune = "Abidjan";
  let premierePhoto: string | null = null;

  if (url && key && id) {
    const sb = createClient(url, key);
    const { data: annonce } = await sb
      .from("annonces")
      .select("titre, prix, commune, photos")
      .eq("id", id)
      .maybeSingle();

    if (annonce) {
      titre = annonce.titre || titre;
      commune = annonce.commune || "Abidjan";
      if (typeof annonce.prix === "number" && annonce.prix > 0) {
        prixTexte = `${annonce.prix.toLocaleString("fr-FR")} FCFA`;
      } else {
        prixTexte = "Prix à débattre";
      }
      if (Array.isArray(annonce.photos)) {
        const valides = annonce.photos.filter(
          (p: unknown): p is string => typeof p === "string" && p.startsWith("http")
        );
        premierePhoto = valides[0] || null;
      }
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          backgroundColor: "#0B1220",
          overflow: "hidden",
          fontFamily: "sans-serif",
        }}
      >
        {/* 1re photo de l'annonce en plein écran */}
        {premierePhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={premierePhoto}
            alt={titre}
            style={{
              width: "1200px",
              height: "630px",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            style={{
              width: "1200px",
              height: "630px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #047857 0%, #0B1220 100%)",
              color: "#F8FAFC",
              fontSize: "48px",
              fontWeight: 900,
            }}
          >
            DJASSA ABIDJAN
          </div>
        )}

        {/* Dégradé sombre discret en bas pour la lisibilité */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(11,18,32,0.18) 0%, rgba(11,18,32,0.05) 45%, rgba(11,18,32,0.88) 100%)",
            display: "flex",
          }}
        />

        {/* Filigrane transparent DJASSA en haut à gauche */}
        <div
          style={{
            position: "absolute",
            top: "28px",
            left: "32px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            backgroundColor: "rgba(4, 120, 87, 0.52)",
            border: "1.5px solid rgba(255, 255, 255, 0.35)",
            padding: "10px 20px",
            borderRadius: "16px",
          }}
        >
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "999px",
              backgroundColor: "#F59E0B",
              display: "flex",
            }}
          />
          <span
            style={{
              color: "rgba(255, 255, 255, 0.92)",
              fontSize: "24px",
              fontWeight: 900,
              letterSpacing: "1.5px",
            }}
          >
            DJASSA ABIDJAN
          </span>
        </div>

        {/* Filigrane diagonal/central très léger et transparent pour protéger la photo */}
        <div
          style={{
            position: "absolute",
            top: "42%",
            left: "50%",
            transform: "translate(-50%, -50%) rotate(-18deg)",
            color: "rgba(255, 255, 255, 0.22)",
            fontSize: "64px",
            fontWeight: 900,
            letterSpacing: "6px",
            display: "flex",
            pointerEvents: "none",
          }}
        >
          DJASSA.CI
        </div>

        {/* Infos de l'annonce en bas */}
        <div
          style={{
            position: "absolute",
            bottom: "30px",
            left: "36px",
            right: "36px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "24px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "780px" }}>
            <span
              style={{
                color: "#34D399",
                fontSize: "22px",
                fontWeight: 800,
                marginBottom: "6px",
              }}
            >
              {commune} · Discussion directe WhatsApp
            </span>
            <span
              style={{
                color: "#FFFFFF",
                fontSize: "38px",
                fontWeight: 900,
                lineHeight: 1.15,
              }}
            >
              {titre.length > 58 ? `${titre.slice(0, 58)}…` : titre}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              backgroundColor: "rgba(4, 120, 87, 0.88)",
              border: "1.5px solid rgba(52, 211, 153, 0.6)",
              color: "#FFFFFF",
              fontSize: "30px",
              fontWeight: 900,
              padding: "14px 24px",
              borderRadius: "18px",
            }}
          >
            {prixTexte}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}