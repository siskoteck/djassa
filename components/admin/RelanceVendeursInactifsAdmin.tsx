"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Clock, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface VendeurInactif {
  id: string;
  nom: string;
  telephone: string;
  commune: string;
  joursSansPublier: number;
  jamaisPublie: boolean;
}

export function RelanceVendeursInactifsAdmin() {
  const [vendeursInactifs, setVendeursInactifs] = useState<VendeurInactif[]>([]);
  const [seuilJours, setSeuilJours] = useState<number>(14);
  const [chargement, setChargement] = useState(true);
  const [dejaRelances, setDejaRelances] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("djassa-admin-vendeurs-relances") || "[]"
      );
      if (Array.isArray(saved)) setDejaRelances(saved);
    } catch {}
  }, []);

  useEffect(() => {
    async function chargerInactifs() {
      setChargement(true);
      const [{ data: users }, { data: anns }] = await Promise.all([
        supabase
          .from("utilisateurs")
          .select("id, created_at, nom, telephone, commune")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase
          .from("annonces")
          .select("user_id, created_at")
          .order("created_at", { ascending: false })
          .limit(1000),
      ]);

      const dernierePubParUser = new Map<string, number>();
      for (const a of anns || []) {
        if (!a.user_id) continue;
        const ts = new Date(a.created_at).getTime();
        const prev = dernierePubParUser.get(a.user_id) || 0;
        if (ts > prev) dernierePubParUser.set(a.user_id, ts);
      }

      const maintenant = Date.now();
      const liste: VendeurInactif[] = [];

      for (const u of users || []) {
        const tel = String(u.telephone || "").replace(/\D/g, "");
        if (tel.length < 8) continue;

        const lastPub = dernierePubParUser.get(u.id);
        const refTs = lastPub || new Date(u.created_at).getTime();
        const jours = Math.floor((maintenant - refTs) / (1000 * 60 * 60 * 24));

        if (jours >= seuilJours) {
          liste.push({
            id: u.id,
            nom: u.nom || "Vendeur DJASSA",
            telephone: tel,
            commune: u.commune || "Abidjan",
            joursSansPublier: jours,
            jamaisPublie: !lastPub,
          });
        }
      }

      liste.sort((a, b) => b.joursSansPublier - a.joursSansPublier);
      setVendeursInactifs(liste);
      setChargement(false);
    }

    chargerInactifs();
  }, [seuilJours]);

  function genererLienRelance(v: VendeurInactif): string {
    const tel225 = v.telephone.startsWith("225")
      ? v.telephone
      : `225${v.telephone}`;
    const prenom = v.nom.trim().split(" ")[0] || "cher vendeur";
    const texte = v.jamaisPublie
      ? `Bonjour ${prenom} 👋, c'est l'équipe *DJASSA Abidjan* ! Tu es inscrit sur notre marché mais tu n'as pas encore publié d'article. Des acheteurs à *${v.commune}* cherchent de bonnes affaires en ce moment. Publie gratuitement en 30s ici 👉 https://djassa-abidjan.online/publier`
      : `Bonjour ${prenom} 👋, c'est l'équipe *DJASSA Abidjan* ! Ça fait *${v.joursSansPublier} jours* que tu n'as pas publié d'article sur le djassa. Si tu as de nouveaux articles à vendre à *${v.commune}*, publie-les gratuitement ici pour recevoir des messages WhatsApp directs 👉 https://djassa-abidjan.online/publier`;

    return "https://wa.me/" + tel225 + "?text=" + encodeURIComponent(texte);
  }

  function marquerRelance(id: string) {
    const maj = Array.from(new Set([...dejaRelances, id]));
    setDejaRelances(maj);
    try {
      localStorage.setItem("djassa-admin-vendeurs-relances", JSON.stringify(maj));
    } catch {}
  }

  return (
    <div className="bg-[#111827] rounded-2xl border border-[#1F2937] p-4 sm:p-5 text-[#F8FAFC] my-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#F8FAFC] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#34D399]" />
            <span>Relance des vendeurs inactifs ({vendeursInactifs.length})</span>
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Envoi d&apos;un message WhatsApp personnalisé en 1 clic aux vendeurs sans publication récente
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {[7, 14, 30].map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setSeuilJours(j)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                seuilJours === j
                  ? "bg-[#047857] border-[#059669] text-[#F8FAFC]"
                  : "bg-[#0F172A] border-[#1F2937] text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              {j}j+
            </button>
          ))}
        </div>
      </div>

      {chargement ? (
        <p className="text-xs text-[#94A3B8]">Analyse des vendeurs inactifs…</p>
      ) : vendeursInactifs.length === 0 ? (
        <p className="text-xs text-[#94A3B8]">
          Aucun vendeur inactif depuis plus de {seuilJours} jours.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
          {vendeursInactifs.slice(0, 30).map((v) => {
            const estRelance = dejaRelances.includes(v.id);
            return (
              <div
                key={v.id}
                className="bg-[#0F172A] border border-[#1F2937] rounded-xl p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#F8FAFC] truncate">
                    {v.nom}
                  </p>
                  <p className="text-[11px] text-[#94A3B8] truncate">
                    {v.commune} ·{" "}
                    <span className="text-amber-300 font-semibold">
                      {v.jamaisPublie
                        ? `Inscrit depuis ${v.joursSansPublier}j (0 annonce)`
                        : `${v.joursSansPublier}j sans publier`}
                    </span>
                  </p>
                </div>

                <a
                  href={genererLienRelance(v)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => marquerRelance(v.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition ${
                    estRelance
                      ? "bg-[#1F2937] text-[#34D399]"
                      : "bg-[#047857] hover:bg-[#059669] text-[#F8FAFC]"
                  }`}
                >
                  {estRelance ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Relancé</span>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Relancer</span>
                    </>
                  )}
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}