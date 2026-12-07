"use client";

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
        alert("Vous avez effectué trop de demandes de contact. Patientez 1 minute.");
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

  return (
    <article className="group bg-[#111827] rounded-xl border border-[#1F2937] hover:border-[#059669]/60 overflow-hidden transition flex flex-col justify-between">
      <Link href={`/annonces/${annonce.id}`} className="block flex-1">
        <div className="relative aspect-square bg-[#0F172A] overflow-hidden">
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
            <div className="w-full h-full flex flex-col items-center justify-center text-[#94A3B8] p-4 text-center">
              <ShoppingBag className="w-6 h-6 mb-1 stroke-[1.75]" />
              <span className="text-[11px]">Sans photo</span>
            </div>
          )}

          {annonce.booste && (
            <span className="absolute top-2 left-2 bg-amber-500/90 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full pointer-events-none">
              À la une
            </span>
          )}

          <button
            type="button"
            onClick={toggleFavori}
            aria-label={estFavori ? "Retirer des favoris" : "Ajouter aux favoris"}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0B1220]/70 hover:bg-[#0B1220] text-[#F8FAFC] flex items-center justify-center transition cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 stroke-[1.75] ${
                estFavori ? "fill-rose-500 text-rose-500" : "text-[#F8FAFC]"
              }`}
            />
          </button>

          {(annonce.video_url || photos.length > 1) && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 pointer-events-none">
              {annonce.video_url && (
                <span className="inline-flex items-center bg-[#0B1220]/75 text-[#F8FAFC] text-[10px] px-1.5 py-0.5 rounded-md">
                  <Video className="w-2.5 h-2.5" />
                </span>
              )}
              {photos.length > 1 && (
                <span className="inline-flex items-center gap-0.5 bg-[#0B1220]/75 text-[#F8FAFC] text-[10px] font-medium px-1.5 py-0.5 rounded-md">
                  <Camera className="w-2.5 h-2.5" />
                  <span>{photos.length}</span>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="p-3 pb-2">
          <h3 className="text-xs sm:text-[13px] font-medium text-[#F8FAFC] group-hover:text-[#34D399] line-clamp-2 leading-snug">
            {annonce.titre}
          </h3>

          <p className="text-sm sm:text-base font-black text-[#34D399] tracking-tight mt-1">
            {formaterPrixFCFA(annonce.prix)}
          </p>

          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#94A3B8] truncate max-w-full">
            <MapPin className="w-3 h-3 shrink-0 stroke-[1.75]" />
            <span className="truncate">
              {annonce.commune || "Abidjan"}
              {annonce.quartier ? ` · ${annonce.quartier}` : ""}
            </span>
          </p>
        </div>
      </Link>

      {aUnContact && (
        <div className="px-3 pb-3 pt-1">
          <button
            type="button"
            onClick={ouvrirWhatsAppSecurise}
            disabled={ouvertureWa}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#047857] hover:bg-[#059669] disabled:opacity-70 text-[#F8FAFC] font-semibold text-xs py-2 px-3 rounded-lg transition cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
            <span>{ouvertureWa ? "Ouverture..." : "WhatsApp"}</span>
          </button>
        </div>
      )}
    </article>
  );
}