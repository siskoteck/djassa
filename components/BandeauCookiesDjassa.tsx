"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CLE_CONSENTEMENT_DJASSA = "djassa-cookies-consent-ci";

export function BandeauCookiesDjassa() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const choix = localStorage.getItem(CLE_CONSENTEMENT_DJASSA);
      if (!choix) {
        setVisible(true);
      }
    } catch {}
  }, []);

  function enregistrerChoix(valeur: "accepte" | "refuse") {
    try {
      localStorage.setItem(CLE_CONSENTEMENT_DJASSA, valeur);
    } catch {}
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Gestion des cookies DJASSA"
      className="fixed bottom-20 md:bottom-4 inset-x-3 sm:inset-x-auto sm:right-4 sm:max-w-md z-50 bg-[#111827] border border-[#1F2937] rounded-2xl p-4 shadow-lg text-[#F8FAFC]"
    >
      <p className="text-xs font-bold text-[#F8FAFC]">
        Données personnelles &amp; Cookies (Loi n° 2013-450 · ARTCI)
      </p>
      <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
        DJASSA utilise des traceurs techniques essentiels (session, PWA hors-ligne,
        favoris) et, avec votre accord, une mesure d&apos;audience anonyme.{" "}
        <Link
          href="/confidentialite#cookies"
          className="text-[#34D399] font-semibold hover:underline"
        >
          En savoir plus
        </Link>
        .
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => enregistrerChoix("refuse")}
          className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#1F2937] text-[#CBD5E1] hover:bg-[#1F2937] transition cursor-pointer"
        >
          Refuser
        </button>
        <button
          type="button"
          onClick={() => enregistrerChoix("accepte")}
          className="text-xs font-bold px-3.5 py-1.5 rounded-xl bg-[#047857] hover:bg-[#059669] text-[#F8FAFC] transition cursor-pointer"
        >
          Accepter
        </button>
      </div>
    </aside>
  );
}