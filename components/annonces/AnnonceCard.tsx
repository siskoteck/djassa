"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  MapPin,
  Camera,
  Eye,
  Star,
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
  const estNouveau =
    annonce.created_at &&
    Date.now() - new Date(annonce.created_at).getTime() < 24 * 60 * 60 * 1000;

  const lienWhatsApp = genererLienWhatsAppAchat(
    annonce.telephone || "",
    annonce.titre,
    annonce.prix
  );

  return (
    <article className="group bg-white rounded-xl border border-stone-200/90 hover:border-emerald-700/40 overflow-hidden transition duration-200 flex flex-col justify-between">
      <div>
        {/* Photographie 4:3 sobre, sans stickers envahissants */}
        <div className="relative aspect-4/3 bg-stone-100 overflow-hidden">
          <Link href={`/annonces/${annonce.id}`} className="block w-full h-full">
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
              <div className="w-full h-full flex flex-col items-center justify-center bg-stone-100 text-stone-500 p-4 text-center">
                <ShoppingBag className="w-6 h-6 mb-1 stroke-[1.5]" />
                <span className="text-[11px] font-medium">Sans photo</span>
              </div>
            )}
          </Link>

          {/* Micro-badge discret en haut à gauche */}
          <div className="absolute top-2 left-2 flex items-center gap-1 pointer-events-none">
            {annonce.booste ? (
              <span className="inline-flex items-center gap-1 bg-amber-800/90 backdrop-blur-xs text-amber-50 text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded-md">
                <Star className="w-2.5 h-2.5 fill-amber-200 text-amber-200" />
                <span>Sponsorisé</span>
              </span>
            ) : estNouveau ? (
              <span className="bg-emerald-900/85 backdrop-blur-xs text-emerald-50 text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded-md">
                Nouveau
              </span>
            ) : null}
          </div>

          {/* Bouton Favori discret en haut à droite */}
          <button
            type="button"
            onClick={toggleFavori}
            aria-label={estFavori ? "Retirer des favoris" : "Ajouter aux favoris"}
            className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-white/90 hover:bg-white border border-stone-200/80 flex items-center justify-center transition cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 transition ${
                estFavori ? "fill-rose-600 text-rose-600" : "text-stone-600"
              }`}
            />
          </button>

          {/* Indicateur médias discret en bas à droite */}
          {(annonce.video_url || photos.length > 1) && (
            <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1 pointer-events-none">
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

        {/* Hiérarchie typographique éditoriale */}
        <Link href={`/annonces/${annonce.id}`} className="block p-3 pb-2">
          <div className="flex items-baseline justify-between gap-1.5">
            <p className="text-base sm:text-[17px] font-bold text-zinc-900 tracking-tight leading-snug">
              {formaterPrixFCFA(annonce.prix)}
            </p>
            {annonce.etat && (
              <span className="text-[11px] font-medium text-stone-500 truncate max-w-[45%]">
                {annonce.etat}
              </span>
            )}
          </div>

          <h3 className="text-xs sm:text-[13px] font-medium text-zinc-800 group-hover:text-emerald-800 mt-1 line-clamp-2 leading-snug">
            {annonce.titre}
          </h3>

          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-stone-500">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 text-emerald-800 shrink-0 stroke-[1.75]" />
              <span className="truncate">
                {annonce.commune || "Abidjan"}
                {annonce.quartier ? ` · ${annonce.quartier}` : ""}
              </span>
            </span>

            {typeof annonce.vues === "number" && annonce.vues > 0 && (
              <span className="inline-flex items-center gap-0.5 shrink-0 text-stone-400">
                <Eye className="w-3 h-3" />
                <span>{annonce.vues}</span>
              </span>
            )}
          </div>
        </Link>
      </div>

      {/* Actions compactes en bas de carte */}
      <div className="px-3 pb-3 pt-1.5 grid grid-cols-2 gap-1.5">
        <Link
          href={`/annonces/${annonce.id}`}
          className="inline-flex items-center justify-center bg-stone-100 hover:bg-stone-200/80 text-zinc-800 font-semibold text-xs py-1.5 px-2 rounded-lg transition truncate"
        >
          Détails
        </Link>

        {lienWhatsApp ? (
          <a
            href={lienWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs py-1.5 px-2 rounded-lg transition min-w-0"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
            <span className="truncate">WhatsApp</span>
          </a>
        ) : (
          <Link
            href={`/annonces/${annonce.id}`}
            className="inline-flex items-center justify-center bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs py-1.5 px-2 rounded-lg transition"
          >
            Contacter
          </Link>
        )}
      </div>
    </article>
  );
}