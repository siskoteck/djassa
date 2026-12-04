"use client";
import { BannierePromoOraimo } from "@/components/BannierePromoOraimo";

import { useState, useMemo } from "react";
import Link from "next/link";
import { AnnonceCard } from "@/components/annonces/AnnonceCard";
import { EmptyAnnonces } from "@/components/annonces/EmptyAnnonces";
import { SearchBarDjassa } from "@/components/search/SearchBarDjassa";
import { CategoriesGrid } from "@/components/categories/CategoriesGrid";
import type { Annonce, Categorie } from "@/lib/types";

const COMMUNES_POPULAIRES = [
  "Toutes",
  "Treichville",
  "Cocody",
  "Yopougon",
  "Marcory",
  "Plateau",
  "Koumassi",
  "Abobo",
  "Port-Bouët",
  "Bingerville",
];

export function HomeDjassaClient({
  categoriesInitiales,
  annoncesInitiales,
  totalAnnonces,
}: {
  categoriesInitiales: Categorie[];
  annoncesInitiales: Annonce[];
  totalAnnonces?: number;
}) {
  const totalActif = typeof totalAnnonces === "number" ? totalAnnonces : annoncesInitiales.length;
  const [recherche, setRecherche] = useState("");
  const [commune, setCommune] = useState("Toutes");
  const [categorieId, setCategorieId] = useState<number | "Toutes">("Toutes");

  const annoncesFiltrees = useMemo(() => {
    return annoncesInitiales.filter((a) => {
      const q = recherche.trim().toLowerCase();
      const matchRecherche =
        !q ||
        a.titre.toLowerCase().includes(q) ||
        (a.quartier || "").toLowerCase().includes(q);

      const matchCommune =
        commune === "Toutes" ||
        a.commune.toLowerCase() === commune.toLowerCase();

      const matchCategorie =
        categorieId === "Toutes" || a.categorie_id === categorieId;

      return matchRecherche && matchCommune && matchCategorie;
    });
  }, [annoncesInitiales, recherche, commune, categorieId]);

  const annoncesAlaUne = useMemo(
    () => annoncesFiltrees.filter((a) => a.booste),
    [annoncesFiltrees]
  );

  const aUnFiltreActif =
    recherche.trim() !== "" ||
    commune !== "Toutes" ||
    categorieId !== "Toutes";
  return (
    <div className="bg-gray-50/60">
      <section
        className={`bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-600 text-white px-4 relative overflow-hidden transition-all ${
          aUnFiltreActif ? "pt-3 pb-4" : "pt-6 pb-7"
        }`}
      >
        <div className="animate-djassa-fade-up max-w-5xl mx-auto text-center relative z-10">
          <BannierePromoOraimo />
      {!aUnFiltreActif && (
            <>
              <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-xs border border-white/20 text-xs font-extrabold px-3.5 py-1 rounded-full mb-2">
                LE GRAND MARCHÉ EN LIGNE D&apos;ABIDJAN
              </span>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                Achetez et vendez près de chez vous sur{" "}
                <span className="text-amber-300">DJASSA</span>
              </h1>
              <p className="text-emerald-50 text-xs sm:text-sm mt-2 max-w-2xl mx-auto">
                Téléphones, voitures, meubles, vêtements ou logements à Treichville,
                Cocody, Yopougon, Marcory et partout à Abidjan.
              </p>
            </>
          )}

          <SearchBarDjassa
            recherche={recherche}
            setRecherche={setRecherche}
            commune={commune}
            setCommune={setCommune}
            onReset={() => {
              setRecherche("");
              setCommune("Toutes");
              setCategorieId("Toutes");
            }}
          />

                {!aUnFiltreActif && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-emerald-100 font-semibold">
              <span>{totalActif} bonnes affaires actives à Abidjan</span>
              <span>•</span>
              <span>Publication 100 % gratuite</span>
              <span>•</span>
              <span>Discussion WhatsApp directe</span>
              <span>•</span>
              <span>Remise en main propre à Abidjan</span>
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <span className="text-xs font-extrabold text-gray-500 shrink-0">
            Communes :
          </span>
          {COMMUNES_POPULAIRES.map((c) => {
            const actif = commune === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCommune(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all duration-200 ${
                  actif
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "bg-white border border-gray-200 text-gray-700 hover:border-emerald-400 hover:text-emerald-700"
                }`}
              >
                {c === "Toutes" ? "Tout Abidjan" : c}
              </button>
            );
          })}
        </div>
      </section>

            {!aUnFiltreActif && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-3">
          <CategoriesGrid
            categories={categoriesInitiales}
            categorieId={categorieId}
            setCategorieId={setCategorieId}
          />
        </section>
      )}

      {!aUnFiltreActif && annoncesAlaUne.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base sm:text-lg font-black text-gray-900 flex items-center gap-2">
              <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-lg text-xs">
                À la une
              </span>
              <span>Sélection Abidjan</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {annoncesAlaUne.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-gray-900">
              {aUnFiltreActif
                ? `Résultats filtrés (${annoncesFiltrees.length})`
                : `Bonnes affaires récentes (${totalActif})`}
            </h2>
            {aUnFiltreActif && (
              <button
                type="button"
                onClick={() => {
                  setRecherche("");
                  setCommune("Toutes");
                  setCategorieId("Toutes");
                }}
                className="text-xs font-bold text-red-600 hover:underline mt-0.5"
              >
                Effacer les filtres actifs
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/annonces"
              className="text-xs sm:text-sm font-bold text-gray-700 hover:text-emerald-700"
            >
              Tout voir →
            </Link>
            <Link
              href="/publier"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition shadow-xs"
            >
              + Vendre un article
            </Link>
          </div>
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
      </section>
    </div>
  );
}