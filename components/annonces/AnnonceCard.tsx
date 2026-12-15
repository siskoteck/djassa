"use client";

import { toast } from "sonner";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Camera, Video, MessageCircle, ShoppingBag } from "lucide-react";
import type { Annonce } from "@/lib/types";
import { lireFavorisLocaux, basculerFavoriSynchronise } from "@/lib/favorisSync";

function formaterPrixFCFA(prix: number | null | undefined): string {
  if (typeof prix !== "number" || prix <= 0) return "Prix à débattre";
  return `${prix.toLocaleString("fr-FR")} FCFA`;
}

export function AnnonceCard({ annonce }: { annonce: Annonce }) {
  const [estFavori, setEstFavori] = useState(false);
  const [ouvertureWa, setOuvertureWa] = useState(false);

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

  async function ouvrirWhatsAppSecurise(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (ouvertureWa) return;

    setOuvertureWa(true);
    try {
      const res = await fetch("/api/whatsapp-annonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ annonceId: String(annonce.id) }),
      });
      const data = await res.json();
      if (res.ok && data?.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
      } else if (res.status === 429) {
        toast.error("Vous avez effectué trop de demandes de contact. Patientez 1 minute.");
      } else {
        window.location.href = `/annonces/${annonce.id}`;
      }
    } catch {
      window.location.href = `/annonces/${annonce.id}`;
    } finally {
      setOuvertureWa(false);
    }
  }

  const photos = Array.isArray(annonce.photos) ? annonce.photos.filter(Boolean) : [];
  const photoPrincipale = photos[0] || null;
  const aUnContact = Boolean(annonce.telephone && String(annonce.telephone).trim().length >= 8);
  const lieuTexte = `${annonce.commune || "Abidjan"}${annonce.quartier ? ` · ${annonce.quartier}` : ""}`;

  return (
    <article className="group bg-white dark:bg-[var(--djassa-surface)] rounded-xl border border-gray-200 dark:border-slate-800 hover:border-[#15803D] dark:hover:border-emerald-500/60 overflow-hidden transition flex flex-col justify-between">
      <Link href={`/annonces/${annonce.id}`} className="block flex-1">
        <div className="relative aspect-[4/3] bg-[#FAFAF7] dark:bg-[var(--djassa-bg)] overflow-hidden border-b border-gray-100 dark:border-slate-800">
          {photoPrincipale ? (
            <Image
              unoptimized
              src={photoPrincipale}
              alt={`${annonce.titre} à ${lieuTexte} — DJASSA Abidjan`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover group-hover:scale-[1.02] transition duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-slate-500 p-4 text-center">
              <ShoppingBag className="w-6 h-6 mb-1 stroke-[1.75]" />
              <span className="text-[11px]">Sans photo</span>
            </div>
          )}

          {annonce.booste && (
            <span className="absolute top-2 left-2 bg-[#FEF3C7] text-[#B45309] border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md pointer-events-none">
              À la une
            </span>
          )}

          <button
            type="button"
            onClick={toggleFavori}
            aria-label={estFavori ? "Retirer des favoris" : "Ajouter aux favoris"}
            className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-white/90 dark:bg-[var(--djassa-bg)]/80 hover:bg-white text-[#1F2937] dark:text-slate-100 border border-gray-200/80 dark:border-slate-700 flex items-center justify-center transition cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 stroke-[1.75] ${
                estFavori ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
          </button>

          {(annonce.video_url || photos.length > 1) && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 pointer-events-none">
              {annonce.video_url && (
                <span className="inline-flex items-center bg-black/75 text-white text-[10px] px-1.5 py-0.5 rounded-md">
                  <Video className="w-2.5 h-2.5" />
                </span>
              )}
              {photos.length > 1 && (
                <span className="inline-flex items-center gap-0.5 bg-black/75 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md">
                  <Camera className="w-2.5 h-2.5" />
                  <span>{photos.length}</span>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="p-3 pb-2">
          <h3 className="text-xs sm:text-[13px] font-medium text-[#1F2937] dark:text-slate-100 group-hover:text-[#15803D] dark:group-hover:text-emerald-400 line-clamp-2 leading-snug">
            {annonce.titre}
          </h3>

          <p className="text-sm sm:text-base font-bold text-[#15803D] dark:text-emerald-400 tracking-tight mt-1">
            {formaterPrixFCFA(annonce.prix)}
          </p>

          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-slate-400 truncate max-w-full">
            <MapPin className="w-3 h-3 shrink-0 stroke-[1.75]" />
            <span className="truncate">{lieuTexte}</span>
          </p>
        </div>
      </Link>

      {aUnContact && (
        <div className="px-3 pb-3 pt-1">
          <button
            type="button"
            onClick={ouvrirWhatsAppSecurise}
            disabled={ouvertureWa}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#15803D] hover:bg-[#166534] disabled:opacity-70 text-white font-semibold text-xs py-2 px-3 rounded-lg transition cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
            <span>{ouvertureWa ? "Ouverture..." : "WhatsApp"}</span>
          </button>
        </div>
      )}
    </article>
  );
}