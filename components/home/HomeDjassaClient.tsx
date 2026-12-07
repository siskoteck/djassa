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
  ArrowRight,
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

  const communesAffichees = voirToutesCommunes
    ? COMMUNES_ABIDJAN
    : COMMUNES_ABIDJAN.slice(0, 5);

  return (
    <div className="bg-[#FAF9F6] text-zinc-900 pb-14">
      <section className="bg-white border-b border-stone-200/90 pt-5 pb-6 px-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
            Abidjan · {totalAnnonces} bonnes affaires actives · Zéro commission
          </p>

          <h1 className="text-xl sm:text-3xl font-bold text-zinc-900 tracking-tight mt-1 leading-snug">
            Le vrai djassa d&apos;Abidjan. <span className="text-[#064E3B]">Achetez et vendez sans palabres.</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl">
            De Treichville à Yopougon, en passant par Cocody et Marcory. Discussion directe sur WhatsApp et remise en main propre.
          </p>

          <form
            onSubmit={soumettreRecherche}
            className="mt-4 bg-[#FAF9F6] p-2 rounded-xl border border-stone-200 grid grid-cols-1 md:grid-cols-12 gap-2"
          >
            <div className="md:col-span-6 relative flex items-center">
              <Search className="w-4 h-4 text-emerald-800 absolute left-3 pointer-events-none stroke-[1.75]" />
              <label htmlFor="djassa-hero-search" className="sr-only">
                Que cherchez-vous ?
              </label>
              <input
                id="djassa-hero-search"
                type="text"
                style={{ fontSize: "16px" }}
                value={requete}
                onChange={(e) => setRequete(e.target.value)}
                placeholder="Que cherchez-vous ? (iPhone, Split, Voiture...)"
                className="w-full pl-9 pr-8 py-2.5 rounded-lg bg-white border border-stone-200 text-base sm:text-sm font-medium text-zinc-900 placeholder:text-stone-400 focus:outline-none focus:border-emerald-700"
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
                  className="absolute right-2.5 text-stone-500 hover:text-zinc-900 text-xs font-bold px-1.5 py-0.5 rounded-md bg-stone-100 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="md:col-span-4 relative flex items-center">
              <MapPin className="w-4 h-4 text-emerald-800 absolute left-3 pointer-events-none stroke-[1.75]" />
              <label htmlFor="djassa-hero-commune" className="sr-only">
                Commune d&apos;Abidjan
              </label>
              <select
                id="djassa-hero-commune"
                style={{ fontSize: "16px" }}
                value={communeFiltre}
                onChange={(e) => setCommuneFiltre(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white border border-stone-200 text-base sm:text-sm font-medium text-zinc-900 focus:outline-none focus:border-emerald-700"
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
              className="md:col-span-2 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-sm py-2.5 px-4 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Trouver</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" />
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCommuneFiltre("")}
              className={`text-xs font-medium px-2.5 py-1 rounded-md border transition cursor-pointer ${
                communeFiltre === ""
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-stone-700 border-stone-200 hover:border-emerald-700/40"
              }`}
            >
              Tout Abidjan
            </button>

            {communesAffichees.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCommuneFiltre(communeFiltre === c ? "" : c)}
                className={`text-xs font-medium px-2.5 py-1 rounded-md border transition cursor-pointer ${
                  communeFiltre === c
                    ? "bg-emerald-800 text-white border-emerald-800"
                    : "bg-white text-stone-700 border-stone-200 hover:border-emerald-700/40"
                }`}
              >
                {c}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setVoirToutesCommunes(!voirToutesCommunes)}
              className="text-xs font-semibold text-emerald-800 hover:underline px-1.5 py-1 cursor-pointer"
            >
              {voirToutesCommunes ? "Réduire" : "+8 communes"}
            </button>
          </div>
        </div>
      </section>
      {categoriesInitiales.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-5 pb-1">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-xs bg-amber-500" /><h2 className="text-sm font-bold text-zinc-900">Rayons du marché</h2></div>

            <div className="flex items-center gap-1">
              {categorieFiltre !== null && (
                <button
                  type="button"
                  onClick={() => setCategorieFiltre(null)}
                  className="text-xs font-semibold text-rose-700 hover:underline mr-2 cursor-pointer"
                >
                  Effacer
                </button>
              )}

              <button
                type="button"
                onClick={() => defilerCarrousel("gauche")}
                aria-label="Catégories précédentes"
                className="w-7 h-7 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => defilerCarrousel("droite")}
                aria-label="Catégories suivantes"
                className="w-7 h-7 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div
            ref={carrouselRef}
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 snap-x scroll-smooth"
          >
            {categoriesInitiales.map((cat) => {
              const Icone = iconeCategorie(cat.nom);
              const actif = categorieFiltre === Number(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategorieFiltre(actif ? null : Number(cat.id))}
                  className={`snap-start shrink-0 h-10 inline-flex items-center gap-2 px-3.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    actif
                      ? "bg-[#064E3B] text-white border-[#064E3B]"
                      : "bg-white hover:bg-amber-50/50 text-zinc-800 border-stone-200 hover:border-amber-500/50"
                  }`}
                >
                  <Icone
                    className={`w-4 h-4 shrink-0 stroke-[1.9] ${
                      actif ? "text-amber-300" : "text-[#047857]"
                    }`}
                  />
                  <span className="whitespace-nowrap">{cat.nom}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {annoncesALaUne.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm sm:text-base font-bold text-zinc-900">
              Les bonnes affaires à la une
            </h2>
            <Link
              href="/annonces"
              className="text-xs font-semibold text-emerald-800 hover:underline"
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

      <section className="max-w-6xl mx-auto px-4 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm sm:text-base font-bold text-zinc-900">
            Annonces récentes ({annoncesFiltrees.length})
          </h2>

          <div className="flex items-center gap-3">
            <Link
              href="/annonces"
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              Catalogue →
            </Link>
            <Link
              href="/publier"
              className="inline-flex items-center gap-1 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Vendre</span>
            </Link>
          </div>
        </div>

        {annoncesFiltrees.length === 0 ? (
          <div className="bg-white rounded-xl border border-stone-200 p-8 text-center">
            <p className="text-sm font-medium text-stone-600">
              Aucune annonce ne correspond à ce filtre pour le moment.
            </p>
            <button
              type="button"
              onClick={() => {
                setCommuneFiltre("");
                setCategorieFiltre(null);
              }}
              className="mt-3 bg-emerald-800 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {annoncesFiltrees.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}