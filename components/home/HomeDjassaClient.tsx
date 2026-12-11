"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  Smartphone,
  Laptop,
  Car,
  Home,
  Shirt,
  Sofa,
  Briefcase,
  ShoppingBag,
  Wrench,
  Zap,
  Baby,
  PartyPopper,
  Printer,
  Sprout,
  Gamepad2,
  BookOpen,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Annonce, Categorie } from "@/lib/types";
import { AnnonceCard } from "@/components/annonces/AnnonceCard";

const COMMUNES_ABIDJAN = [
  "Treichville",
  "Cocody",
  "Yopougon",
  "Marcory",
  "Plateau",
  "Koumassi",
  "Abobo",
  "Port-Bouët",
  "Adjamé",
  "Bingerville",
  "Anyama",
  "Attécoubé",
  "Songon",
];

function iconeCategorie(nom: string) {
  const n = nom.toLowerCase();
  if (n.includes("téléphone") || n.includes("tablette")) return Smartphone;
  if (n.includes("informatique") || n.includes("électronique")) return Laptop;
  if (n.includes("véhicule") || n.includes("moto")) return Car;
  if (n.includes("immobilier") || n.includes("location")) return Home;
  if (n.includes("mode") || n.includes("beauté") || n.includes("cosmétique")) return Shirt;
  if (n.includes("maison") || n.includes("électroménager")) return Sofa;
  if (n.includes("emploi") || n.includes("service")) return Briefcase;
  if (n.includes("construction") || n.includes("quincaillerie")) return Wrench;
  if (n.includes("électrogène") || n.includes("solaire")) return Zap;
  if (n.includes("bébé") || n.includes("enfant")) return Baby;
  if (n.includes("événementiel") || n.includes("décoration")) return PartyPopper;
  if (n.includes("bureautique") || n.includes("commerce")) return Printer;
  if (n.includes("agriculture") || n.includes("vivrier")) return Sprout;
  if (n.includes("jeu") || n.includes("console")) return Gamepad2;
  if (n.includes("livre") || n.includes("formation")) return BookOpen;
  return ShoppingBag;
}

export function HomeDjassaClient({
  categoriesInitiales = [],
  annoncesInitiales = [],
  totalAnnonces = 0,
}: {
  categoriesInitiales: Categorie[];
  annoncesInitiales: Annonce[];
  totalAnnonces: number;
}) {
  const router = useRouter();
  const [requete, setRequete] = useState("");
  const [communeFiltre, setCommuneFiltre] = useState("");
  const [categorieFiltre, setCategorieFiltre] = useState<number | null>(null);
  const [voirToutesCommunes, setVoirToutesCommunes] = useState(false);
  const carrouselRef = useRef<HTMLDivElement | null>(null);

  function defilerCarrousel(direction: "gauche" | "droite") {
    if (!carrouselRef.current) return;
    carrouselRef.current.scrollBy({
      left: direction === "gauche" ? -240 : 240,
      behavior: "smooth",
    });
  }

  function soumettreRecherche(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (requete.trim()) params.set("q", requete.trim());
    if (communeFiltre) params.set("commune", communeFiltre);
    if (categorieFiltre) params.set("categorie", String(categorieFiltre));
    const qs = params.toString();
    router.push(qs ? `/annonces?${qs}` : "/annonces");
  }

  const annoncesFiltrees = useMemo(() => {
    return annoncesInitiales.filter((a) => {
      if (communeFiltre && a.commune !== communeFiltre) return false;
      if (categorieFiltre && Number(a.categorie_id) !== categorieFiltre) return false;
      return true;
    });
  }, [annoncesInitiales, communeFiltre, categorieFiltre]);

  const annoncesALaUne = useMemo(
    () => annoncesFiltrees.filter((a) => Boolean(a.booste)).slice(0, 8),
    [annoncesFiltrees]
  );

  const annoncesRecentes = useMemo(() => {
    const idsALaUne = new Set(annoncesALaUne.map((a) => String(a.id)));
    return annoncesFiltrees.filter((a) => !idsALaUne.has(String(a.id)));
  }, [annoncesFiltrees, annoncesALaUne]);

  const communesAffichees = voirToutesCommunes
    ? COMMUNES_ABIDJAN
    : COMMUNES_ABIDJAN.slice(0, 5);

  return (
    <div className="bg-[#FAFAF7] dark:bg-[#FAFAF7] dark:bg-[#0B1220] text-[#1F2937] dark:text-[#1F2937] dark:text-slate-100 pb-20 overflow-x-clip">
      {/* 2. Hero Dark #0B1220 / #0F172A */}
      <section className="bg-white dark:bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-slate-800 pt-5 pb-6 px-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D] dark:text-emerald-400">
            ABIDJAN · {totalAnnonces >= 300 ? `${totalAnnonces} BONNES AFFAIRES ACTIVES` : "DE NOUVELLES ANNONCES CHAQUE JOUR"} · ZÉRO COMMISSION
          </p>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1.5 leading-tight">
            <span className="block text-[#1F2937] dark:text-slate-100">Le vrai djassa d&apos;Abidjan.</span>
            <span className="block text-[#15803D] dark:text-emerald-400">Achetez et vendez sans palabres.</span>
          </h1>

          <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-300 mt-2 max-w-2xl line-clamp-2">
            De Treichville à Yopougon, Cocody et Marcory. Discussion directe sur WhatsApp et remise en main propre.
          </p>

          {/* 3. Bloc recherche dark #111827 bordure #1F2937 rounded-2xl */}
          <form
            onSubmit={soumettreRecherche}
            className="mt-4 bg-[#FAFAF7] dark:bg-[#FAFAF7] dark:bg-[#0F172A] border border-gray-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-6 relative flex items-center">
              <Search className="w-4 h-4 text-gray-600 dark:text-slate-400 absolute left-3.5 pointer-events-none stroke-[1.75]" />
              <label htmlFor="djassa-hero-search" className="sr-only">
                Que cherchez-vous ?
              </label>
              <input
                id="djassa-hero-search"
                type="text"
                style={{ fontSize: "16px" }}
                value={requete}
                onChange={(e) => setRequete(e.target.value)}
                placeholder="Que cherchez-vous ? (iPhone, Split, ...)"
                className="w-full h-12 pl-10 pr-8 rounded-xl bg-[#FAFAF7] dark:bg-[#0F172A] border border-gray-200 dark:border-slate-800 text-base sm:text-sm text-[#1F2937] dark:text-slate-100 placeholder:text-gray-600 dark:text-slate-400 focus:outline-none focus:border-[#059669]"
              />
              {requete && (
                <button
                  type="button"
                  onClick={() => {
                    setRequete("");
                    if (document.activeElement instanceof HTMLElement) {
                      document.activeElement.blur();
                    }
                  }}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 text-gray-600 dark:text-slate-400 hover:text-[#1F2937] dark:text-slate-100 text-xs font-bold px-1.5 py-0.5 rounded-md bg-[#1F2937] cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="md:col-span-4 relative flex items-center">
              <MapPin className="w-4 h-4 text-gray-600 dark:text-slate-400 absolute left-3.5 pointer-events-none stroke-[1.75]" />
              <label htmlFor="djassa-hero-commune" className="sr-only">
                Toutes les communes d&apos;Abidjan
              </label>
              <select
                id="djassa-hero-commune"
                style={{ fontSize: "16px" }}
                value={communeFiltre}
                onChange={(e) => setCommuneFiltre(e.target.value)}
                className="w-full h-12 pl-10 pr-3 rounded-xl bg-[#FAFAF7] dark:bg-[#0F172A] border border-gray-200 dark:border-slate-800 text-base sm:text-sm text-[#1F2937] dark:text-slate-100 focus:outline-none focus:border-[#059669]"
              >
                <option value="">Toutes les communes d&apos;Abidjan</option>
                {COMMUNES_ABIDJAN.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="Hors Abidjan">Hors Abidjan (Intérieur)</option>
              </select>
            </div>

            <button
              type="submit"
              className="md:col-span-2 w-full h-12 bg-[#15803D] hover:bg-[#166534] text-[#1F2937] dark:text-slate-100 font-semibold text-sm rounded-xl transition flex items-center justify-center cursor-pointer"
            >
              Trouver
            </button>
          </form>

          {/* 4. Chips communes : rangée horizontale scrollable gap-2 */}
          <div className="no-scrollbar mt-3.5 flex items-center gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setCommuneFiltre("")}
              className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                communeFiltre === ""
                  ? "bg-[#15803D] text-[#1F2937] dark:text-slate-100 border-[#047857]"
                  : "bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100 border-gray-200 dark:border-slate-800 hover:border-[#059669]"
              }`}
            >
              Tout Abidjan
            </button>

            {communesAffichees.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCommuneFiltre(communeFiltre === c ? "" : c)}
                className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                  communeFiltre === c
                    ? "bg-[#15803D] text-[#1F2937] dark:text-slate-100 border-[#047857]"
                    : "bg-white dark:bg-[#111827] text-[#1F2937] dark:text-slate-100 border-gray-200 dark:border-slate-800 hover:border-[#059669]"
                }`}
              >
                {c}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setVoirToutesCommunes(!voirToutesCommunes)}
              className="shrink-0 text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:text-[#6EE7B7] px-2 py-1.5 cursor-pointer"
            >
              {voirToutesCommunes ? "Réduire" : "+8 communes"}
            </button>
          </div>
        </div>
      </section>
      {/* 5. Rayons du marché (catégories) : 2 cartes visibles + spill sur mobile */}
      {categoriesInitiales.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#1F2937] dark:text-slate-100">
                Rayons du marché
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              {categorieFiltre !== null && (
                <button
                  type="button"
                  onClick={() => setCategorieFiltre(null)}
                  className="text-xs font-semibold text-amber-400 hover:underline mr-1.5 cursor-pointer"
                >
                  Effacer
                </button>
              )}

              <button
                type="button"
                onClick={() => defilerCarrousel("gauche")}
                aria-label="Rayons précédents"
                className="w-7 h-7 rounded-lg bg-white dark:bg-[#111827] hover:bg-[#1F2937] border border-gray-200 dark:border-slate-800 text-[#1F2937] dark:text-slate-100 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
              </button>

              <button
                type="button"
                onClick={() => defilerCarrousel("droite")}
                aria-label="Rayons suivants"
                className="w-7 h-7 rounded-lg bg-white dark:bg-[#111827] hover:bg-[#1F2937] border border-gray-200 dark:border-slate-800 text-[#1F2937] dark:text-slate-100 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>
          </div>

          <div
            ref={carrouselRef}
            className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1 snap-x scroll-smooth"
          >
            {categoriesInitiales.map((cat) => {
              const Icone = iconeCategorie(cat.nom);
              const actif = categorieFiltre === Number(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategorieFiltre(actif ? null : Number(cat.id))}
                  className={`snap-start shrink-0 w-[44%] sm:w-44 h-11 px-3 rounded-xl border flex items-center gap-2.5 text-left transition cursor-pointer ${
                    actif
                      ? "bg-[#15803D] text-[#1F2937] dark:text-slate-100 border-[#059669]"
                      : "bg-white dark:bg-[#111827] hover:bg-[#162033] text-[#1F2937] dark:text-slate-100 border-gray-200 dark:border-slate-800"
                  }`}
                >
                  <Icone
                    className={`w-4 h-4 shrink-0 stroke-[1.75] ${
                      actif ? "text-amber-300" : "text-[#15803D] dark:text-emerald-400"
                    }`}
                  />
                  <span className="text-xs font-medium truncate">
                    {cat.nom}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Section "À la une" */}
      {annoncesALaUne.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm sm:text-base font-bold text-[#1F2937] dark:text-slate-100">
              Les bonnes affaires à la une
            </h2>
            <Link
              href="/annonces"
              className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:text-[#6EE7B7]"
            >
              Tout le marché →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {annoncesALaUne.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        </section>
      )}

      {/* Annonces récentes */}
      <section className="max-w-6xl mx-auto px-4 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm sm:text-base font-bold text-[#1F2937] dark:text-slate-100">
            Annonces récentes ({annoncesRecentes.length})
          </h2>

          <div className="flex items-center gap-3">
            <Link
              href="/annonces"
              className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:text-[#6EE7B7]"
            >
              Catalogue →
            </Link>
            <Link
              href="/publier"
              className="inline-flex items-center gap-1 bg-[#15803D] hover:bg-[#166534] text-[#1F2937] dark:text-slate-100 text-xs font-semibold px-3 py-1.5 rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Vendre</span>
            </Link>
          </div>
        </div>

        {annoncesRecentes.length === 0 ? (
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-slate-800 p-8 text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-slate-400">
              Aucune annonce ne correspond à ce filtre pour le moment.
            </p>
            <button
              type="button"
              onClick={() => {
                setCommuneFiltre("");
                setCategorieFiltre(null);
              }}
              className="mt-3 bg-[#15803D] hover:bg-[#166534] text-[#1F2937] dark:text-slate-100 text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {annoncesRecentes.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}