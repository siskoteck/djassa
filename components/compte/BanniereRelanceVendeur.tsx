"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, PlusCircle, X } from "lucide-react";

interface AnnonceMin {
  created_at: string;
}

export function BanniereRelanceVendeur({
  nom,
  commune,
  annonces,
}: {
  nom: string;
  commune: string;
  annonces: AnnonceMin[];
}) {
  const [joursInactifs, setJoursInactifs] = useState<number | null>(null);
  const [masquee, setMasquee] = useState(false);

  useEffect(() => {
    try {
      const snooze = localStorage.getItem("djassa-relance-vendeur-snooze");
      if (snooze && Date.now() < Number(snooze)) {
        setMasquee(true);
        return;
      }
    } catch {}

    if (!annonces || annonces.length === 0) {
      setJoursInactifs(14);
      return;
    }

    const plusRecenteMs = Math.max(
      ...annonces.map((a) => new Date(a.created_at).getTime() || 0)
    );
    if (plusRecenteMs > 0) {
      const diffJours = Math.floor(
        (Date.now() - plusRecenteMs) / (1000 * 60 * 60 * 24)
      );
      if (diffJours >= 10) {
        setJoursInactifs(diffJours);
      }
    }
  }, [annonces]);

  function fermerTemporairement() {
    setMasquee(true);
    try {
      localStorage.setItem(
        "djassa-relance-vendeur-snooze",
        String(Date.now() + 7 * 24 * 60 * 60 * 1000)
      );
    } catch {}
  }

  if (masquee || joursInactifs === null) return null;

  const prenom = (nom || "").trim().split(" ")[0] || "Vendeur";

  return (
    <div className="relative rounded-2xl bg-gradient-to-r from-[#047857]/25 via-[#111827] to-[#111827] border border-[#059669]/50 p-4 sm:p-5 text-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <button
        type="button"
        onClick={fermerTemporairement}
        aria-label="Fermer le rappel"
        className="absolute top-3 right-3 text-[#94A3B8] hover:text-[#F8FAFC] p-1 rounded-lg transition cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3 pr-6">
        <div className="w-10 h-10 rounded-xl bg-[#047857] text-[#F8FAFC] flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-5 h-5 stroke-[1.75]" />
        </div>
        <div>
          <p className="text-sm sm:text-base font-bold text-[#F8FAFC]">
            {annonces.length === 0
              ? `Bienvenue ${prenom} ! Publie ta première annonce aujourd'hui`
              : `Ça fait ${joursInactifs} jours sans nouvelle annonce, ${prenom} !`}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
            Des acheteurs à <strong className="text-[#34D399]">{commune || "Abidjan"}</strong> cherchent de bonnes affaires en ce moment. Publie un article en 30 secondes et discute directement sur WhatsApp.
          </p>
        </div>
      </div>

      <Link
        href="/publier"
        className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 bg-[#047857] hover:bg-[#059669] text-[#F8FAFC] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition"
      >
        <PlusCircle className="w-4 h-4 stroke-[1.75]" />
        <span>Publier un article</span>
      </Link>
    </div>
  );
}