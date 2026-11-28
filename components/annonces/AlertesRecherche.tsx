"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, BookmarkCheck, Trash2, Search } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Annonce, Categorie } from "@/lib/types";

export interface AlerteRechercheItem {
  id: string;
  mot_cle: string;
  categorie: string;
  commune: string;
  prix_max: number | null;
  created_at: string;
}

interface AlertesRechercheProps {
  annonces: Annonce[];
  categories: Categorie[];
  recherche: string;
  commune: string;
  categorieId: number | "Toutes";
  prixMax: string;
  onAppliquerAlerte: (criteres: {
    recherche: string;
    commune: string;
    categorieId: number | "Toutes";
    prixMax: string;
  }) => void;
}

export function AlertesRecherche({
  annonces,
  categories,
  recherche,
  commune,
  categorieId,
  prixMax,
  onAppliquerAlerte,
}: AlertesRechercheProps) {
  const [userId, setUserId] = useState<string | null>(null);
  const [alertes, setAlertes] = useState<AlerteRechercheItem[]>([]);
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerAlertes() {
      const { data: sessionData } = await supabase.auth.getSession();
      const uid = sessionData.session?.user?.id ?? null;
      if (!actif) return;
      setUserId(uid);

      if (!uid) return;

      const { data } = await supabase
        .from("alertes_recherches")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(8);

      if (actif && data) {
        setAlertes(data as AlerteRechercheItem[]);
      }
    }

    chargerAlertes();
    return () => {
      actif = false;
    };
  }, []);

  const aDesCriteres =
    recherche.trim() !== "" ||
    commune !== "Toutes" ||
    categorieId !== "Toutes" ||
    prixMax.trim() !== "";

  async function handleSauvegarder() {
    if (!userId) return;
    setSauvegardeEnCours(true);
    setMessage("");

    const catNom =
      categorieId === "Toutes"
        ? ""
        : categories.find((c) => c.id === categorieId)?.nom || String(categorieId);
    const maxNum = prixMax ? parseInt(prixMax.replace(/\D/g, ""), 10) : null;

    const { data, error } = await supabase
      .from("alertes_recherches")
      .insert({
        user_id: userId,
        mot_cle: recherche.trim(),
        categorie: catNom,
        commune: commune === "Toutes" ? "" : commune,
        prix_max: Number.isFinite(maxNum) ? maxNum : null,
      })
      .select()
      .single();

    if (!error && data) {
      setAlertes((prev) => [data as AlerteRechercheItem, ...prev]);
      setMessage("Recherche sauvegardée dans vos alertes !");
      setTimeout(() => setMessage(""), 3000);
    }
    setSauvegardeEnCours(false);
  }

  async function handleSupprimer(id: string) {
    setAlertes((prev) => prev.filter((a) => a.id !== id));
    await supabase.from("alertes_recherches").delete().eq("id", id);
  }

  function compterCorrespondances(alerte: AlerteRechercheItem): number {
    const terme = (alerte.mot_cle || "").trim().toLowerCase();
    const catObj = categories.find(
      (c) => c.nom.toLowerCase() === (alerte.categorie || "").toLowerCase()
    );

    return annonces.filter((a) => {
      const okMot =
        !terme ||
        a.titre.toLowerCase().includes(terme) ||
        (a.quartier || "").toLowerCase().includes(terme);
      const okCommune =
        !alerte.commune ||
        a.commune.toLowerCase() === alerte.commune.toLowerCase();
      const okCat = !catObj || a.categorie_id === catObj.id;
      const okPrix = alerte.prix_max === null || a.prix <= alerte.prix_max;
      return okMot && okCommune && okCat && okPrix;
    }).length;
  }

  return (
    <div className="pt-3 border-t border-gray-100 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {userId ? (
          <button
            type="button"
            disabled={sauvegardeEnCours || !aDesCriteres}
            onClick={handleSauvegarder}
            className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 text-amber-800 border border-amber-200 font-extrabold text-xs px-3.5 py-2 rounded-xl transition"
          >
            <Bell className="w-3.5 h-3.5 text-amber-700" />
            <span>
              {sauvegardeEnCours
                ? "Sauvegarde..."
                : "Sauvegarder cette recherche (Alerte)"}
            </span>
          </button>
        ) : (
          <Link
            href="/auth/login?redirect=/annonces"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:underline"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Connectez-vous pour sauvegarder vos recherches et alertes</span>
          </Link>
        )}

        {message && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>{message}</span>
          </span>
        )}
      </div>

      {alertes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-gray-500">
            Mes recherches sauvegardées :
          </span>
          {alertes.map((al) => {
            const nb = compterCorrespondances(al);
            const labelParts = [
              al.mot_cle || null,
              al.categorie || null,
              al.commune || null,
              al.prix_max ? `≤ ${al.prix_max.toLocaleString("fr-FR")} F` : null,
            ].filter(Boolean);

            return (
              <div
                key={al.id}
                className="inline-flex items-center gap-1.5 bg-gray-100 hover:bg-emerald-50 border border-gray-200 rounded-full pl-3 pr-1.5 py-1 text-xs transition"
              >
                <button
                  type="button"
                  onClick={() => {
                    const catTrouvee = categories.find(
                      (c) =>
                        c.nom.toLowerCase() === (al.categorie || "").toLowerCase()
                    );
                    onAppliquerAlerte({
                      recherche: al.mot_cle || "",
                      commune: al.commune || "Toutes",
                      categorieId: catTrouvee ? catTrouvee.id : "Toutes",
                      prixMax: al.prix_max ? String(al.prix_max) : "",
                    });
                  }}
                  className="inline-flex items-center gap-1.5 font-bold text-gray-800 hover:text-emerald-800"
                >
                  <Search className="w-3 h-3 text-emerald-700" />
                  <span>{labelParts.join(" • ") || "Toutes annonces"}</span>
                  <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                    {nb}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Supprimer cette alerte"
                  onClick={() => handleSupprimer(al.id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded-full"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}