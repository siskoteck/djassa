"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { COMMUNES_ABIDJAN, ETATS_ARTICLE } from "@/lib/constantes";
import { supabase } from "@/lib/supabase";
import { AnnonceCard } from "@/components/annonces/AnnonceCard";
import { EmptyAnnonces } from "@/components/annonces/EmptyAnnonces";
import { AlertesRecherche } from "@/components/annonces/AlertesRecherche";
import type { Annonce, Categorie } from "@/lib/types";

const TAILLE_PAGE = 36;

export function CatalogueAnnoncesClient({
  annoncesInitiales,
  categoriesInitiales,
  totalAnnonces,
}: {
  annoncesInitiales: Annonce[];
  categoriesInitiales: Categorie[];
  totalAnnonces?: number;
}) {
  const [annoncesListe, setAnnoncesListe] = useState<Annonce[]>(annoncesInitiales);
  const [totalExact, setTotalExact] = useState<number>(
    typeof totalAnnonces === "number" ? totalAnnonces : annoncesInitiales.length
  );
  const [chargementFiltre, setChargementFiltre] = useState(false);
  const [chargementSuite, setChargementSuite] = useState(false);

  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [commune, setCommune] = useState("Toutes");
  const [categorieId, setCategorieId] = useState<number | "Toutes">("Toutes");
  const [etatFiltre, setEtatFiltre] = useState("Tous");
  const [prixMin, setPrixMin] = useState("");
  const [prixMax, setPrixMax] = useState("");
  const [tri, setTri] = useState<"recentes" | "prix_asc" | "prix_desc">("recentes");

  const premierRendu = useRef(true);

  const nbFiltresActifs =
    (commune !== "Toutes" ? 1 : 0) +
    (categorieId !== "Toutes" ? 1 : 0) +
    (etatFiltre !== "Tous" ? 1 : 0) +
    (prixMin ? 1 : 0) +
    (prixMax ? 1 : 0);

  const aUnFiltreOuTri =
    nbFiltresActifs > 0 || recherche.trim().length > 0 || tri !== "recentes";

  const executerRequeteServeur = useCallback(
    async (debut: number, ajouterAlaSuite: boolean) => {
      if (ajouterAlaSuite) {
        setChargementSuite(true);
      } else {
        setChargementFiltre(true);
      }

      let query = supabase
        .from("annonces")
        .select("*", { count: "exact" })
        .or("statut.eq.active,statut.is.null");

      const terme = recherche.trim();
      if (terme) {
        const safe = terme.replace(/[%_,]/g, " ").trim();
        if (safe) {
          query = query.or(`titre.ilike.%${safe}%,quartier.ilike.%${safe}%,description.ilike.%${safe}%`);
        }
      }

      if (commune !== "Toutes") {
        query = query.eq("commune", commune);
      }

      if (categorieId !== "Toutes") {
        query = query.eq("categorie_id", categorieId);
      }

      if (etatFiltre !== "Tous") {
        query = query.eq("etat", etatFiltre);
      }

      const minNum = prixMin ? parseInt(prixMin.replace(/\D/g, ""), 10) : NaN;
      if (!Number.isNaN(minNum) && minNum > 0) {
        query = query.gte("prix", minNum);
      }

      const maxNum = prixMax ? parseInt(prixMax.replace(/\D/g, ""), 10) : NaN;
      if (!Number.isNaN(maxNum) && maxNum > 0) {
        query = query.lte("prix", maxNum);
      }

      if (tri === "prix_asc") {
        query = query.order("prix", { ascending: true });
      } else if (tri === "prix_desc") {
        query = query.order("prix", { ascending: false });
      } else {
        query = query
          .order("booste", { ascending: false })
          .order("created_at", { ascending: false });
      }

      const { data, count, error } = await query.range(debut, debut + TAILLE_PAGE - 1);

      if (!error && Array.isArray(data)) {
        const resultats = data as Annonce[];
        if (ajouterAlaSuite) {
          setAnnoncesListe((prev) => {
            const ids = new Set(prev.map((x) => x.id));
            return [...prev, ...resultats.filter((x) => !ids.has(x.id))];
          });
        } else {
          setAnnoncesListe(resultats);
        }
        if (typeof count === "number") {
          setTotalExact(count);
        }
      }

      setChargementFiltre(false);
      setChargementSuite(false);
    },
    [recherche, commune, categorieId, etatFiltre, prixMin, prixMax, tri]
  );

  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }

    if (!aUnFiltreOuTri) {
      setAnnoncesListe(annoncesInitiales);
      setTotalExact(
        typeof totalAnnonces === "number" ? totalAnnonces : annoncesInitiales.length
      );
      return;
    }

    const timer = window.setTimeout(() => {
      executerRequeteServeur(0, false);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [aUnFiltreOuTri, annoncesInitiales, totalAnnonces, executerRequeteServeur]);

  function reinitialiserTout() {
    setRecherche("");
    setCommune("Toutes");
    setCategorieId("Toutes");
    setEtatFiltre("Tous");
    setPrixMin("");
    setPrixMax("");
    setTri("recentes");
  }

  const aPlusDAnnonces = annoncesListe.length < totalExact;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100 rounded-xl border border-gray-200 dark:border-slate-800 p-3 shadow-xs mb-4 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un article, quartier..."
              className="w-full bg-[#FAFAF7] dark:bg-[#0F172A] text-[#1F2937] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 border border-gray-200 dark:border-slate-800 focus:border-[#059669] focus:outline-none rounded-xl px-3.5 py-2 text-sm pr-8"
            />
            {recherche && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setRecherche("")}
                className="absolute right-2.5 top-2.5 text-gray-600 dark:text-slate-400 hover:text-gray-600 dark:text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-12 gap-1.5 sm:flex sm:items-center sm:gap-2 w-full">
            <select
              aria-label="Catégorie"
              value={categorieId}
              onChange={(e) =>
                setCategorieId(e.target.value === "Toutes" ? "Toutes" : Number(e.target.value))
              }
              style={{ fontSize: "16px" }} className="col-span-5 sm:w-44 w-full min-w-0 truncate border border-gray-200 dark:border-slate-800 focus:border-emerald-600 focus:outline-none rounded-xl px-2 py-2 text-base sm:text-sm bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100"
            >
              <option value="Toutes">Catégories</option>
              {categoriesInitiales.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </select>

            <select
              aria-label="Commune"
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              style={{ fontSize: "16px" }} className="col-span-5 sm:w-40 w-full min-w-0 truncate border border-gray-200 dark:border-slate-800 focus:border-emerald-600 focus:outline-none rounded-xl px-2 py-2 text-base sm:text-sm bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100"
            >
              <option value="Toutes">Communes</option>
              {COMMUNES_ABIDJAN.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltresOuverts((v) => !v)}
              className={`col-span-2 sm:w-auto w-full inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2.5 rounded-xl border text-xs font-extrabold transition ${
                filtresOuverts || nbFiltresActifs > 0
                  ? "bg-[#15803D]/20 border-[#059669] text-[#15803D] dark:text-emerald-400"
                  : "bg-[#FAFAF7] dark:bg-[#0F172A] border-gray-200 dark:border-slate-800 text-gray-600 dark:text-slate-400 hover:bg-[#1F2937]"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filtres</span>
              {nbFiltresActifs > 0 && (
                <span className="bg-emerald-600 text-white text-xs px-1.5 py-0.2 rounded-full">
                  {nbFiltresActifs}
                </span>
              )}
            </button>
          </div>
        </div>
        {filtresOuverts && (
          <div className="pt-2.5 border-t border-gray-200 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                aria-label="État de l'article"
                value={etatFiltre}
                onChange={(e) => setEtatFiltre(e.target.value)}
                className="border border-gray-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100"
              >
                <option value="Tous">Tous les états</option>
                {ETATS_ARTICLE.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={prixMin}
                  onChange={(e) => setPrixMin(e.target.value)}
                  placeholder="Prix min (F)"
                  className="w-full bg-[#FAFAF7] dark:bg-[#0F172A] text-[#1F2937] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 border border-gray-200 dark:border-slate-800 focus:border-[#059669] focus:outline-none rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <span className="text-gray-600 dark:text-slate-400 text-xs">—</span>
                <input
                  type="number"
                  min={0}
                  value={prixMax}
                  onChange={(e) => setPrixMax(e.target.value)}
                  placeholder="Prix max (F)"
                  className="w-full bg-[#FAFAF7] dark:bg-[#0F172A] text-[#1F2937] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 border border-gray-200 dark:border-slate-800 focus:border-[#059669] focus:outline-none rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
              </div>

              <select
                aria-label="Trier par"
                value={tri}
                onChange={(e) =>
                  setTri(e.target.value as "recentes" | "prix_asc" | "prix_desc")
                }
                className="border border-gray-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100"
              >
                <option value="recentes">Trier : Plus récentes</option>
                <option value="prix_asc">Trier : Prix croissant</option>
                <option value="prix_desc">Trier : Prix décroissant</option>
              </select>
            </div>

            <AlertesRecherche
              annonces={annoncesListe}
              categories={categoriesInitiales}
              recherche={recherche}
              commune={commune}
              categorieId={categorieId}
              prixMax={prixMax}
              onAppliquerAlerte={({
                recherche: r,
                commune: c,
                categorieId: cat,
                prixMax: max,
              }) => {
                setRecherche(r);
                setCommune(c);
                setCategorieId(cat);
                setPrixMax(max);
              }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 mb-3">
        <h1 className="text-sm sm:text-base font-black text-[#1F2937] dark:text-slate-100">
          {chargementFiltre
            ? "Recherche en cours..."
            : `${totalExact} annonce(s) disponible(s) à Abidjan`}
        </h1>
        {(nbFiltresActifs > 0 || recherche.trim()) && (
          <button
            type="button"
            onClick={reinitialiserTout}
            className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {annoncesListe.length === 0 && !chargementFiltre ? (
        <EmptyAnnonces onReinitialiser={aUnFiltreOuTri ? reinitialiserTout : undefined} />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {annoncesListe.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>

          {aPlusDAnnonces && (
            <div className="mt-8 flex flex-col items-center gap-2">
              <p className="text-xs text-gray-600 dark:text-slate-400">
                Affichage de {annoncesListe.length} sur {totalExact} annonces
              </p>
              <button
                type="button"
                disabled={chargementSuite}
                onClick={() => executerRequeteServeur(annoncesListe.length, true)}
                className="px-6 py-3 rounded-xl bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100 border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-extrabold text-xs sm:text-sm shadow-xs transition disabled:opacity-50"
              >
                {chargementSuite ? "Chargement en cours..." : "Charger plus d'annonces"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
