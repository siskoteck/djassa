"use client";

import { useState, useMemo } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { COMMUNES_ABIDJAN, ETATS_ARTICLE } from "@/lib/constantes";
import { AnnonceCard } from "@/components/annonces/AnnonceCard";
import { EmptyAnnonces } from "@/components/annonces/EmptyAnnonces";
import { AlertesRecherche } from "@/components/annonces/AlertesRecherche";
import type { Annonce, Categorie } from "@/lib/types";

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
  const [chargementSuite, setChargementSuite] = useState(false);
  const totalActif = typeof totalAnnonces === "number" ? totalAnnonces : annoncesListe.length;
  const aPlusDAnnonces = annoncesListe.length < totalActif;
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [commune, setCommune] = useState("Toutes");
  const [categorieId, setCategorieId] = useState<number | "Toutes">("Toutes");
  const [etatFiltre, setEtatFiltre] = useState("Tous");
  const [prixMin, setPrixMin] = useState("");
  const [prixMax, setPrixMax] = useState("");
  const [tri, setTri] = useState<"recentes" | "prix_asc" | "prix_desc">("recentes");

  const annoncesFiltrees = useMemo(() => {
    const minNum = prixMin ? parseInt(prixMin.replace(/\D/g, ""), 10) : null;
    const maxNum = prixMax ? parseInt(prixMax.replace(/\D/g, ""), 10) : null;

    return annoncesListe
      .filter((a) => {
        const terme = recherche.trim().toLowerCase();
        const matchRecherche =
          !terme ||
          a.titre.toLowerCase().includes(terme) ||
          (a.quartier || "").toLowerCase().includes(terme);

        const matchCommune =
          commune === "Toutes" ||
          a.commune.toLowerCase() === commune.toLowerCase();

        const matchCategorie =
          categorieId === "Toutes" || a.categorie_id === categorieId;

        const matchEtat = etatFiltre === "Tous" || a.etat === etatFiltre;
        const matchMin = minNum === null || a.prix >= minNum;
        const matchMax = maxNum === null || a.prix <= maxNum;

        return (
          matchRecherche &&
          matchCommune &&
          matchCategorie &&
          matchEtat &&
          matchMin &&
          matchMax
        );
      })
      .sort((a, b) => {
        if (tri === "prix_asc") {
          if (a.prix === 0 && b.prix > 0) return 1;
          if (b.prix === 0 && a.prix > 0) return -1;
          return a.prix - b.prix;
        }
        if (tri === "prix_desc") return b.prix - a.prix;
        if (a.booste !== b.booste) return a.booste ? -1 : 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [annoncesListe, recherche, commune, categorieId, etatFiltre, prixMin, prixMax, tri]);
  const nbFiltresActifs =
    (commune !== "Toutes" ? 1 : 0) +
    (categorieId !== "Toutes" ? 1 : 0) +
    (etatFiltre !== "Tous" ? 1 : 0) +
    (prixMin ? 1 : 0) +
    (prixMax ? 1 : 0);


  async function chargerPlusAnnonces() {
    if (chargementSuite || !aPlusDAnnonces) return;
    setChargementSuite(true);
    const debut = annoncesListe.length;
    const fin = debut + 35;

    const { data, error } = await supabase
      .from("annonces")
      .select("*")
      .or("statut.eq.active,statut.is.null")
      .order("booste", { ascending: false })
      .order("created_at", { ascending: false })
      .range(debut, fin);

    if (!error && Array.isArray(data) && data.length > 0) {
      setAnnoncesListe((prev) => {
        const ids = new Set(prev.map((x) => x.id));
        const nouvelles = (data as Annonce[]).filter((x) => !ids.has(x.id));
        return [...prev, ...nouvelles];
      });
    }
    setChargementSuite(false);
  }

  function reinitialiserTout() {
    setRecherche("");
    setCommune("Toutes");
    setCategorieId("Toutes");
    setEtatFiltre("Tous");
    setPrixMin("");
    setPrixMax("");
    setTri("recentes");
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-3 shadow-xs mb-4 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un article, quartier..."
              className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-3.5 py-2 text-sm pr-8"
            />
            {recherche && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setRecherche("")}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <select
              aria-label="Catégorie"
              value={categorieId}
              onChange={(e) =>
                setCategorieId(e.target.value === "Toutes" ? "Toutes" : Number(e.target.value))
              }
              className="flex-1 sm:w-44 border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-2.5 py-2 text-xs sm:text-sm bg-white"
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
              className="flex-1 sm:w-40 border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-2.5 py-2 text-xs sm:text-sm bg-white"
            >
              <option value="Toutes">Communes</option>
              {COMMUNES_ABIDJAN.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltresOuverts((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold shrink-0 transition ${
                filtresOuverts || nbFiltresActifs > 0
                  ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                  : "bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filtres</span>
              {nbFiltresActifs > 0 && (
                <span className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                  {nbFiltresActifs}
                </span>
              )}
            </button>
          </div>
        </div>

        {filtresOuverts && (
          <div className="pt-2.5 border-t border-gray-100 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                aria-label="État de l'article"
                value={etatFiltre}
                onChange={(e) => setEtatFiltre(e.target.value)}
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white"
              >
                <option value="Tous">Tous les états</option>
                {ETATS_ARTICLE.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={prixMin}
                  onChange={(e) => setPrixMin(e.target.value)}
                  placeholder="Prix min (F)"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <span className="text-gray-400 text-xs">—</span>
                <input
                  type="number"
                  min={0}
                  value={prixMax}
                  onChange={(e) => setPrixMax(e.target.value)}
                  placeholder="Prix max (F)"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
              </div>

              <select
                aria-label="Trier par"
                value={tri}
                onChange={(e) =>
                  setTri(e.target.value as "recentes" | "prix_asc" | "prix_desc")
                }
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold bg-white"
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
              onAppliquerAlerte={({ recherche: r, commune: c, categorieId: cat, prixMax: max }) => {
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
        <h1 className="text-sm sm:text-base font-black text-gray-900">
          {nbFiltresActifs > 0 || recherche.trim() ? `${annoncesFiltrees.length} résultat(s) trouvé(s)` : `${totalActif} annonce(s) disponible(s) à Abidjan`}
        </h1>
        {(nbFiltresActifs > 0 || recherche) && (
          <button
            type="button"
            onClick={reinitialiserTout}
            className="text-xs font-bold text-amber-700 hover:underline"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {annoncesFiltrees.length === 0 ? (
        <EmptyAnnonces />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {annoncesFiltrees.map((annonce) => (
            <AnnonceCard key={annonce.id} annonce={annonce} />
          ))}
        </div>
      )}
    </div>
  );
}