"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface JourStat {
  date: string;
  label: string;
  visiteursUniques: number;
  pagesVues: number;
}

export function StatistiquesVisiteursAdmin({ couleur = "orange" }: { couleur?: "orange" | "emerald" }) {
  const [jours, setJours] = useState<JourStat[]>([]);
  const [topPages, setTopPages] = useState<{ chemin: string; vues: number }[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let actif = true;

    async function chargerStats() {
      const ilYa7Jours = new Date();
      ilYa7Jours.setDate(ilYa7Jours.getDate() - 6);
      const dateDebut = ilYa7Jours.toISOString().slice(0, 10);

      const { data } = await supabase
        .from("visites_quotidiennes")
        .select("date_jour, visiteur_hash, chemin")
        .gte("date_jour", dateDebut)
        .limit(10000);

      if (!actif) return;

      const lignes = (data || []) as { date_jour: string; visiteur_hash: string; chemin: string }[];
      const listeJours: JourStat[] = [];

      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().slice(0, 10);
        const lignesJour = lignes.filter((l) => l.date_jour === iso);
        const uniques = new Set(lignesJour.map((l) => l.visiteur_hash)).size;
        listeJours.push({
          date: iso,
          label: d.toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "2-digit" }),
          visiteursUniques: uniques,
          pagesVues: lignesJour.length,
        });
      }

      const compteurPages: Record<string, number> = {};
      for (const l of lignes) {
        compteurPages[l.chemin] = (compteurPages[l.chemin] || 0) + 1;
      }
      const top = Object.entries(compteurPages)
        .map(([chemin, vues]) => ({ chemin, vues }))
        .sort((a, b) => b.vues - a.vues)
        .slice(0, 5);

      setJours(listeJours);
      setTopPages(top);
      setChargement(false);
    }

    chargerStats();
    return () => {
      actif = false;
    };
  }, []);

  const aujourdhui = jours.at(-1)?.visiteursUniques ?? 0;
  const hier = jours.at(-2)?.visiteursUniques ?? 0;
  const total7j = jours.reduce((acc, j) => acc + j.visiteursUniques, 0);
  const maxJour = Math.max(1, ...jours.map((j) => j.visiteursUniques));

  const accentBg = couleur === "emerald" ? "bg-emerald-600" : "bg-orange-600";
  const accentText = couleur === "emerald" ? "text-emerald-700" : "text-orange-700";

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-black text-gray-900">
            📊 Audience &amp; Visiteurs par jour (Admin)
          </h2>
          <p className="text-xs text-gray-500">
            Visiteurs uniques quotidiens sur les 7 derniers jours
          </p>
        </div>
        {chargement && (
          <span className="text-xs font-semibold text-gray-400">Actualisation...</span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
          <p className="text-[11px] font-bold text-gray-500">Aujourd&apos;hui</p>
          <p className={`text-2xl font-black mt-0.5 ${accentText}`}>{aujourdhui}</p>
          <p className="text-[11px] text-gray-400">visiteur(s)</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
          <p className="text-[11px] font-bold text-gray-500">Hier</p>
          <p className="text-2xl font-black text-gray-900 mt-0.5">{hier}</p>
          <p className="text-[11px] text-gray-400">visiteur(s)</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
          <p className="text-[11px] font-bold text-gray-500">Cumul 7 jours</p>
          <p className="text-2xl font-black text-gray-900 mt-0.5">{total7j}</p>
          <p className="text-[11px] text-gray-400">visites uniques</p>
        </div>
      </div>

      {/* Histogramme 7 jours */}
      <div className="grid grid-cols-7 gap-2 items-end h-28 pt-3 border-t border-gray-100">
        {jours.map((j) => {
          const hauteurPct = Math.max(8, Math.round((j.visiteursUniques / maxJour) * 100));
          return (
            <div key={j.date} className="flex flex-col items-center gap-1 h-full justify-end">
              <span className="text-[11px] font-extrabold text-gray-800">
                {j.visiteursUniques}
              </span>
              <div
                style={{ height: `${hauteurPct}%` }}
                className={`w-full max-w-[34px] rounded-t-lg transition-all ${accentBg}`}
                title={`${j.label} : ${j.visiteursUniques} visiteur(s), ${j.pagesVues} page(s) vue(s)`}
              />
              <span className="text-[10px] font-semibold text-gray-500 truncate max-w-full">
                {j.label}
              </span>
            </div>
          );
        })}
      </div>

      {topPages.length > 0 && (
        <div className="pt-3 border-t border-gray-100 space-y-1.5">
          <p className="text-xs font-extrabold text-gray-700">Pages les plus consultées (7j)</p>
          <div className="space-y-1">
            {topPages.map((p) => (
              <div key={p.chemin} className="flex items-center justify-between text-xs text-gray-600">
                <span className="truncate font-mono text-[11px]">{p.chemin}</span>
                <span className="font-bold text-gray-900 shrink-0 ml-2">{p.vues} vues</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}