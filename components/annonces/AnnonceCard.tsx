"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  MapPin,
  Camera,
  Sparkles,
  Eye,
  Star,
  Video,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import type { Annonce } from "@/lib/types";
import { formaterNumeroWhatsApp } from "@/lib/whatsapp";
import { lireFavorisLocaux, basculerFavoriSynchronise } from "@/lib/favorisSync";

function formaterPrixFCFA(prix: number | null | undefined): string {
  if (typeof prix !== "number" || prix <= 0) return "Prix à débattre";
  return `${prix.toLocaleString("fr-FR")} FCFA`;
}

function tempsEcoule(dateStr?: string | null): string {
  if (!dateStr) return "";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const jours = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (jours <= 0) return "Aujourd'hui";
  if (jours === 1) return "Hier";
  if (jours < 30) return `Il y a ${jours} j`;
  return "";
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

  const telWa = formaterNumeroWhatsApp(annonce.telephone || "");
  const msgWa = encodeURIComponent(
    `Bonjour, je suis intéressé(e) par votre annonce "${annonce.titre}" (${formaterPrixFCFA(annonce.prix)}) sur DJASSA.`
  );

  return (
    <article className="group bg-white rounded-3xl border border-gray-200 hover:border-emerald-300 overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col justify-between">
      <div>
        {/* Zone Image 4:3 */}
        <div className="relative aspect-4/3 bg-gray-100 overflow-hidden">
          <Link href={`/annonces/${annonce.id}`} className="block w-full h-full">
            {photoPrincipale ? (
              <Image
                unoptimized
                src={photoPrincipale}
                alt={annonce.titre}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover group-hover:scale-105 transition duration-300"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50/70 text-emerald-700 p-4 text-center">
                <ShoppingBag className="w-8 h-8 mb-1.5 opacity-80" />
                <span className="text-xs font-bold">Voir l&apos;annonce</span>
              </div>
            )}
          </Link>

          {/* Badges haut gauche */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5 pointer-events-none">
            {annonce.booste && (
              <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-xs">
                <Star className="w-3 h-3 fill-white" />
                <span>À la une</span>
              </span>
            )}
            {estNouveau && !annonce.booste && (
              <span className="inline-flex items-center gap-1 bg-emerald-700 text-white text-xs font-extrabold px-2.5 py-0.5 rounded-full shadow-xs">
                <Sparkles className="w-3 h-3" />
                <span>Nouveau</span>
              </span>
            )}
          </div>

          {/* Bouton Favori haut droite */}
          <button
            type="button"
            onClick={toggleFavori}
            aria-label={estFavori ? "Retirer des favoris" : "Ajouter aux favoris"}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm border border-gray-200 flex items-center justify-center transition cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition ${
                estFavori ? "fill-rose-600 text-rose-600" : "text-gray-600"
              }`}
            />
          </button>

          {/* Compteurs médias bas */}
          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            {annonce.etat ? (
              <span className="bg-black/65 backdrop-blur-xs text-white text-xs font-semibold px-2 py-0.5 rounded-md truncate max-w-[70%]">
                {annonce.etat}
              </span>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-1">
              {annonce.video_url && (
                <span className="inline-flex items-center gap-0.5 bg-black/70 text-white text-xs font-bold px-1.5 py-0.5 rounded-md">
                  <Video className="w-3 h-3" />
                </span>
              )}
              {photos.length > 1 && (
                <span className="inline-flex items-center gap-1 bg-black/70 text-white text-xs font-bold px-2 py-0.5 rounded-md">
                  <Camera className="w-3 h-3" />
                  <span>{photos.length}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Infos produit */}
        <Link href={`/annonces/${annonce.id}`} className="block p-3.5 pb-2">
          <p className="text-base sm:text-lg font-black text-gray-900 tracking-tight leading-tight">
            {formaterPrixFCFA(annonce.prix)}
          </p>

          <h3 className="text-xs sm:text-sm font-bold text-gray-800 group-hover:text-emerald-700 mt-1 line-clamp-2 leading-snug">
            {annonce.titre}
          </h3>

          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-600">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">
                {annonce.commune || "Abidjan"}
                {annonce.quartier ? ` • ${annonce.quartier}` : ""}
              </span>
            </span>

            {typeof annonce.vues === "number" && annonce.vues > 0 && (
              <span className="inline-flex items-center gap-1 shrink-0 text-gray-500">
                <Eye className="w-3 h-3" />
                <span>{annonce.vues}</span>
              </span>
            )}
          </div>
        </Link>
      </div>

      {/* Actions rapides bas de carte */}
      <div className="px-2.5 pb-3 pt-1.5 grid grid-cols-2 gap-1.5">
        <Link
          href={`/annonces/${annonce.id}`}
          className="inline-flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-xs py-2 px-1.5 rounded-xl transition truncate"
        >
          Détails
        </Link>

        {telWa ? (
          <a
            href={`https://wa.me{telWa}?text=${msgWa}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs py-2 px-1.5 rounded-xl transition shadow-2xs min-w-0"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">WhatsApp</span>
          </a>
        ) : (
          <Link
            href={`/annonces/${annonce.id}`}
            className="inline-flex items-center justify-center bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs py-2 px-1.5 rounded-xl transition"
          >
            Contacter
          </Link>
        )}
      </div>
    </article>
  );
}