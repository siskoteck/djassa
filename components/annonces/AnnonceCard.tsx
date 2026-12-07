"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  MapPin,
  Camera,
  Video,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import type { Annonce } from "@/lib/types";
import { genererLienWhatsAppAchat } from "@/lib/whatsapp";
import { lireFavorisLocaux, basculerFavoriSynchronise } from "@/lib/favorisSync";

function formaterPrixFCFA(prix: number | null | undefined): string {
  if (typeof prix !== "number" || prix <= 0) return "Prix à débattre";
  return `${prix.toLocaleString("fr-FR")} FCFA`;
}

export function AnnonceCard({ annonce }: { annonce: Annonce }) {
  const [estFavori, setEstFavori] = useState(false);

  useEffect(() => {
    setEstFavori(lireFavorisLocaux().includes(String(annonce.id)));
  }, [annonce.id]);

  async function toggleFavori(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const suivants = await basculerFavoriSynchronise(String(annonce.id));
    setEstFavori(suivants.includes(String(annonce.id)));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("djassa-favoris-maj"));
    }
  }

  const photos = Array.isArray(annonce.photos) ? annonce.photos.filter(Boolean) : [];
  const photoPrincipale = photos[0] || null;
  const lienWhatsApp = genererLienWhatsAppAchat(
    annonce.telephone || "",
    annonce.titre
  );

  return (
    <article className="group bg-[var(--djassa-surface)] rounded-xl border border-[var(--djassa-border)] hover:border-[#064E3B]/50 overflow-hidden transition duration-200 flex flex-col justify-between">
      {/* Toute la zone photo + infos est cliquable */}
      <Link href={`/annonces/${annonce.id}`} className="block flex-1">
        <div className="relative aspect-4/3 bg-stone-100 overflow-hidden">
          {photoPrincipale ? (
            <Image
              unoptimized
              src={photoPrincipale}
              alt={annonce.titre}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover group-hover:scale-[1.03] transition duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAF9F6] text-stone-400 p-4 text-center">
              <ShoppingBag className="w-6 h-6 mb-1 stroke-[1.5]" />
              <span className="text-[11px] font-medium">Sans photo</span>
            </div>
          )}

          {/* Badge À la une discret en haut à gauche */}
          {annonce.booste && (
            <span className="absolute top-2 left-2 bg-zinc-900/75 backdrop-blur-xs text-amber-300 border border-amber-400/30 text-[10px] font-medium px-1.5 py-0.5 rounded-md pointer-events-none">
              À la une
            </span>
          )}

          {/* Bouton Favori haut droite */}
          <button
            type="button"
            onClick={toggleFavori}
            aria-label={estFavori ? "Retirer des favoris" : "Ajouter aux favoris"}
            className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-white/90 hover:bg-white border border-stone-200/80 flex items-center justify-center transition cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 stroke-[1.75] transition ${
                estFavori ? "fill-rose-600 text-rose-600" : "text-stone-600"
              }`}
            />
          </button>

          {/* Étiquette d'état discrète en bas à gauche de la photo */}
          {annonce.etat && (
            <span className="absolute bottom-2 left-2 bg-white/85 dark:bg-zinc-900/80 backdrop-blur-xs text-zinc-800 dark:text-zinc-100 text-[10px] font-medium px-1.5 py-0.5 rounded-md max-w-[65%] truncate pointer-events-none">
              {annonce.etat}
            </span>
          )}

          {/* Compteur médias discret en bas à droite */}
          {(annonce.video_url || photos.length > 1) && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 pointer-events-none">
              {annonce.video_url && (
                <span className="inline-flex items-center bg-zinc-900/75 text-white text-[10px] px-1.5 py-0.5 rounded-md">
                  <Video className="w-2.5 h-2.5" />
                </span>
              )}
              {photos.length > 1 && (
                <span className="inline-flex items-center gap-0.5 bg-zinc-900/75 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md">
                  <Camera className="w-2.5 h-2.5" />
                  <span>{photos.length}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Hiérarchie : Prix fort -> Titre -> Lieu discret */}
        <div className="p-3 pb-2">
          <p className="text-base sm:text-[17px] font-black text-[#064E3B] tracking-tight leading-snug">
            {formaterPrixFCFA(annonce.prix)}
          </p>

          <h3 className="text-xs sm:text-[13px] font-medium text-zinc-900 group-hover:text-[#047857] mt-0.5 line-clamp-2 leading-snug">
            {annonce.titre}
          </h3>

          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-stone-500 truncate max-w-full">
            <MapPin className="w-3 h-3 text-stone-400 shrink-0 stroke-[1.75]" />
            <span className="truncate">
              {annonce.commune || "Abidjan"}
              {annonce.quartier ? ` · ${annonce.quartier}` : ""}
            </span>
          </p>
        </div>
      </Link>

      {/* Un seul bouton d'action WhatsApp propre en bas */}
      {lienWhatsApp && (
        <div className="px-3 pb-3 pt-1">
          <a
            href={lienWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#064E3B] hover:bg-[#047857] text-white font-semibold text-xs py-2 px-3 rounded-lg transition"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
            <span>Écrire sur WhatsApp</span>
          </a>
        </div>
      )}
    </article>
  );
}