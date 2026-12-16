"use client";

import { useEffect, useState } from "react";
import { BellPlus, Trash2, Search, MapPin, Banknote, Tag } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface AlerteRecherche {
  id: string;
  mot_cle: string | null;
  categorie: string | null;
  commune: string | null;
  prix_max: number | null;
  created_at: string;
}

const COMMUNES_ABIDJAN = [
  "Toutes les communes",
  "Abobo",
  "Adjamé",
  "Anyama",
  "Attécoubé",
  "Bingerville",
  "Cocody",
  "Koumassi",
  "Marcory",
  "Plateau",
  "Port-Bouët",
  "Songon",
  "Treichville",
  "Yopougon",
];

export function AlertesRechercheDjassa({ userId }: { userId?: string }) {
  const [alertes, setAlertes] = useState<AlerteRecherche[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [motCle, setMotCle] = useState("");
  const [categorie, setCategorie] = useState("");
  const [commune, setCommune] = useState("");
  const [prixMax, setPrixMax] = useState("");
  const [chargement, setChargement] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;

    async function chargerDonnees() {
      const [resAlertes, resCats] = await Promise.all([
        supabase
          .from("alertes_recherches")
          .select("id, mot_cle, categorie, commune, prix_max, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase.from("categories").select("nom").order("nom", { ascending: true }),
      ]);

      if (resAlertes.data) setAlertes(resAlertes.data as AlerteRecherche[]);
      if (resCats.data) setCategories(resCats.data.map((c) => c.nom));
      setChargement(false);
    }

    chargerDonnees();
  }, [userId]);

  async function creerAlerte(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || saving) return;

    const motNettoye = motCle.trim();
    const catNettoyee = categorie.trim();
    const communeNettoyee = commune === "Toutes les communes" ? "" : commune.trim();
    const prixNombre = prixMax.trim() ? Number(prixMax.replace(/\D/g, "")) : null;

    if (!motNettoye && !catNettoyee && !communeNettoyee) {
      toast.error("Indiquez au moins un mot-clé, une catégorie ou une commune.");
      return;
    }

    if (alertes.length >= 10) {
      toast.error("Vous avez atteint le maximum de 10 alertes actives.");
      return;
    }

    setSaving(true);
    const { data, error } = await supabase
      .from("alertes_recherches")
      .insert([
        {
          user_id: userId,
          mot_cle: motNettoye || null,
          categorie: catNettoyee || null,
          commune: communeNettoyee || null,
          prix_max: prixNombre && prixNombre > 0 ? prixNombre : null,
        },
      ])
      .select("id, mot_cle, categorie, commune, prix_max, created_at")
      .single();

    setSaving(false);

    if (error) {
      toast.error("Erreur lors de la création de l'alerte : " + error.message);
      return;
    }

    if (data) {
      setAlertes((prev) => [data as AlerteRecherche, ...prev]);
      setMotCle("");
      setCategorie("");
      setCommune("");
      setPrixMax("");
      toast.success("Alerte créée ! Vous serez notifié dès qu'une annonce correspond.");
    }
  }

  async function supprimerAlerte(id: string) {
    const { error } = await supabase.from("alertes_recherches").delete().eq("id", id);
    if (!error) {
      setAlertes((prev) => prev.filter((a) => a.id !== id));
      toast.success("Alerte supprimée.");
    }
  }

  if (!userId) return null;
  return (
    <section className="rounded-3xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#1e293b] p-6 shadow-sm space-y-6">
      <div>
        <h2 className="text-lg font-extrabold text-gray-900 dark:text-slate-100 flex items-center gap-2">
          <BellPlus className="w-5 h-5 text-[#15803D] dark:text-[#34D399]" />
          <span>Mes alertes de recherche ({alertes.length}/10)</span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-300 mt-1">
          Recevez une notification dès qu&apos;un vendeur publie un article correspondant à vos critères à Abidjan.
        </p>
      </div>

      <form onSubmit={creerAlerte} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-gray-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-gray-200/80 dark:border-slate-700">
        <div>
          <label htmlFor="alerte-mot-cle" className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-slate-200 mb-1">
            <Search className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Mot-clé recherché</span>
          </label>
          <input
            id="alerte-mot-cle"
            type="text"
            value={motCle}
            onChange={(e) => setMotCle(e.target.value)}
            placeholder="Ex: iPhone 14, Frigo, Canapé..."
            className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="alerte-categorie" className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-slate-200 mb-1">
            <Tag className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Catégorie (optionnel)</span>
          </label>
          <select
            id="alerte-categorie"
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
            className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 rounded-xl px-3.5 py-2 text-sm"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="alerte-commune" className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-slate-200 mb-1">
            <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Commune (optionnel)</span>
          </label>
          <select
            id="alerte-commune"
            value={commune}
            onChange={(e) => setCommune(e.target.value)}
            className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 rounded-xl px-3.5 py-2 text-sm"
          >
            {COMMUNES_ABIDJAN.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="alerte-prix" className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-slate-200 mb-1">
            <Banknote className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Budget max en FCFA (optionnel)</span>
          </label>
          <input
            id="alerte-prix"
            type="number"
            min="0"
            step="500"
            value={prixMax}
            onChange={(e) => setPrixMax(e.target.value)}
            placeholder="Ex: 150000"
            className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Enregistrement…" : "+ Créer cette alerte"}
          </button>
        </div>
      </form>

      {chargement ? (
        <p className="text-xs text-gray-500">Chargement de vos alertes…</p>
      ) : alertes.length === 0 ? (
        <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
          Aucune alerte enregistrée pour le moment. Créez-en une ci-dessus pour ne rater aucune bonne affaire !
        </p>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-slate-700/70">
          {alertes.map((a) => (
            <div key={a.id} className="py-3 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  {a.mot_cle ? `« ${a.mot_cle} »` : a.categorie || "Toutes annonces"}
                </p>
                <p className="text-xs text-gray-600 dark:text-slate-300 flex flex-wrap gap-2">
                  {a.categorie && <span>• {a.categorie}</span>}
                  <span>• {a.commune || "Tout Abidjan"}</span>
                  {a.prix_max && (
                    <span className="font-semibold text-[#15803D] dark:text-[#34D399]">
                      • Max {a.prix_max.toLocaleString("fr-FR")} FCFA
                    </span>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => supprimerAlerte(a.id)}
                aria-label="Supprimer cette alerte"
                className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
