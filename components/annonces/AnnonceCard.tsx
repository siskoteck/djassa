"use client";

import { useState } from "react";
import Link from "next/link";
import type { Annonce } from "@/lib/types";
import { formaterPrixFCFA } from "@/lib/utils";
import { basculerFavoriId, obtenirFavorisIds } from "@/lib/favoris";

function formaterDateRelative(dateIso: string): string {
  const diffMs = Date.now() - new Date(dateIso).getTime();
  const heures = Math.floor(diffMs / (1000 * 60 * 60));
  if (heures < 1) return "À l'instant";
  if (heures < 24) return "Aujourd'hui";
  const jours = Math.floor(heures / 24);
  if (jours === 1) return "Hier";
  if (jours < 30) return `Il y a ${jours} j`;
  return new Date(dateIso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}

export function AnnonceCard({ annonce }: { annonce: Annonce }) {
  const rawPhotos: unknown = annonce.photos;
  const photos: string[] = Array.isArray(rawPhotos)
    ? rawPhotos.filter((u): u is string => typeof u === "string" && u.trim().length > 0)
    : typeof rawPhotos === "string" && rawPhotos.trim()
    ? [rawPhotos.trim()]
    : [];
  const photoPrincipale = photos[0] || null;
  const [animeCoeur, setAnimeCoeur] = useState(false);
  const [estFavori, setEstFavori] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? obtenirFavorisIds().includes(annonce.id)
      : false
  );

  const estNouveau =
    Date.now() - new Date(annonce.created_at).getTime() < 24 * 60 * 60 * 1000;

  function handleToggleFavori(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const maj = basculerFavoriId(annonce.id);
    setEstFavori(maj.includes(annonce.id));
    setAnimeCoeur(true);
    setTimeout(() => setAnimeCoeur(false), 380);
  }

  function handlePartageWhatsApp(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const origine =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://vercel.app";
    const urlAnnonce = `${origine}/annonces/${annonce.id}`;
    const texte = encodeURIComponent(
      `🛍️ *${annonce.titre}*\n💰 Prix : *${formaterPrixFCFA(annonce.prix)}*\n📍 ${annonce.commune}${annonce.quartier ? ` (${annonce.quartier})` : ""}\n👉 Voir l'annonce sur DJASSA Abidjan : ${urlAnnonce}`
    );
    window.open(`https://wa.me{texte}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="animate-djassa-fade-up group bg-white rounded-2xl border border-gray-200/90 overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-500 transition-all duration-200 flex flex-col relative">
      {/* Boutons Favori & Partage WhatsApp 1-clic */}
      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleToggleFavori}
          aria-label={estFavori ? "Retirer des favoris" : "Ajouter aux favoris"}
          title={estFavori ? "Retirer des favoris" : "Sauvegarder"}
          className="w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center text-sm transition active:scale-90"
        >
          <span className={animeCoeur ? "inline-block animate-djassa-heart" : "inline-block"}>
            {estFavori ? "❤️" : "🤍"}
          </span>
        </button>

        <button
          type="button"
          onClick={handlePartageWhatsApp}
          aria-label="Partager sur WhatsApp"
          title="Partager sur WhatsApp"
          className="w-8 h-8 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-sm flex items-center justify-center transition active:scale-90"
        >
          <svg
            viewBox="0 0 32 32"
            className="w-4 h-4 fill-current"
            aria-hidden="true"
          >
            <path d="M16.04 4C9.42 4 4.05 9.37 4.05 15.99c0 2.11.55 4.17 1.6 5.99L4 28l6.19-1.62a11.93 11.93 0 0 0 5.85 1.5h.01c6.62 0 11.99-5.37 11.99-11.99A11.93 11.93 0 0 0 24.52 7.5 11.9 11.9 0 0 0 16.04 4zm6.98 17.16c-.29.82-1.7 1.57-2.36 1.67-.61.09-1.38.13-2.23-.14-.52-.16-1.18-.38-2.03-.75-3.57-1.54-5.9-5.13-6.08-5.37-.18-.24-1.45-1.93-1.45-3.68 0-1.75.92-2.61 1.24-2.97.33-.36.71-.45.95-.45.24 0 .47 0 .68.01.22.01.51-.08.8.61.29.71 1 2.45 1.09 2.63.09.18.15.39.03.63-.12.24-.18.39-.36.6-.18.21-.38.47-.54.63-.18.18-.37.38-.16.74.21.36.93 1.54 2 2.49 1.38 1.23 2.54 1.61 2.9 1.79.36.18.57.15.78-.09.21-.24.9-1.05 1.14-1.41.24-.36.48-.3.81-.18.33.12 2.1.99 2.46 1.17.36.18.6.27.69.42.09.15.09.86-.2 1.68z" />
          </svg>
        </button>
      </div>

      <Link href={`/annonces/${annonce.id}`} className="flex-1 flex flex-col">
        <div className="relative h-48 bg-gray-100 overflow-hidden">
          {photoPrincipale ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoPrincipale}
              alt={annonce.titre}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 text-xs gap-1">
              <span className="text-2xl">📷</span>
              <span>Aucune photo</span>
            </div>
          )}

          {/* Badges haut-gauche */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pr-9">
            {annonce.booste && (
              <span className="animate-djassa-glow bg-amber-400 text-gray-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                ⭐ À la une
              </span>
            )}
            <span className="bg-white/95 backdrop-blur-xs text-gray-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
              {annonce.etat}
            </span>
          </div>

          {/* Compteur photos & vidéo en bas de l'image */}
          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            {estNouveau ? (
              <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                ✨ Nouveau
              </span>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-1">
              {annonce.video_url && (
                <span className="bg-black/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  🎥 Vidéo
                </span>
              )}
              {photos.length > 1 && (
                <span className="bg-black/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  📷 {photos.length}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-emerald-700 font-black text-lg tracking-tight">
              {formaterPrixFCFA(annonce.prix)}
            </p>
            <h3 className="font-bold text-gray-900 text-sm mt-1 line-clamp-2 group-hover:text-emerald-700 transition-colors">
              {annonce.titre}
            </h3>
          </div>

          <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2 text-[11px] text-gray-500">
            <span className="truncate font-medium">
              📍 {annonce.commune}
              {annonce.quartier ? ` • ${annonce.quartier}` : ""}
            </span>

            <div className="flex items-center gap-2 shrink-0">
              {typeof annonce.vues === "number" && annonce.vues > 0 && (
                <span className="font-semibold text-gray-600">
                  👁️ {annonce.vues}
                </span>
              )}
              <span className="text-gray-400">
                {formaterDateRelative(annonce.created_at)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}