"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  Sparkles,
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
  Star,
  Plus,
  ArrowRight,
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
    <div className="bg-slate-50/70 pb-12">
      <section className="bg-gradient-to-b from-emerald-50/90 via-white to-slate-50/60 pt-6 pb-8 px-4 border-b border-emerald-100/80">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 bg-white border border-emerald-200 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                {totalAnnonces} bonnes affaires actives à Abidjan • Zéro commission
              </span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Achetez et vendez{" "}
            <span className="text-emerald-700">près de chez vous</span> sur DJASSA.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Téléphones, véhicules, mode, meubles ou électronique à Treichville, Cocody, Yopougon, Marcory et partout à Abidjan. Discussion directe sur WhatsApp.
          </p>
          <form
            onSubmit={soumettreRecherche}
            className="mt-5 bg-white p-2.5 sm:p-3 rounded-3xl border border-slate-200 shadow-lg shadow-emerald-950/5 grid grid-cols-1 md:grid-cols-12 gap-2.5"
          >
            <div className="md:col-span-6 relative flex items-center">
              <Search className="w-4 h-4 text-emerald-700 absolute left-3.5 pointer-events-none" />
              <label htmlFor="djassa-hero-search" className="sr-only">
                Que cherchez-vous ?
              </label>
              <input
                id="djassa-hero-search"
                style={{ fontSize: "16px" }}
                type="text"
                value={requete}
                onChange={(e) => setRequete(e.target.value)}
                placeholder="Que cherchez-vous ? (iPhone, Split, Voiture, Robe...)"
                className="w-full pl-10 pr-3 py-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="md:col-span-4 relative flex items-center">
              <MapPin className="w-4 h-4 text-emerald-700 absolute left-3.5 pointer-events-none" />
              <label htmlFor="djassa-hero-commune" className="sr-only">
                Commune d&apos;Abidjan
              </label>
              <select
                id="djassa-hero-commune"
                style={{ fontSize: "16px" }}
                value={communeFiltre}
                onChange={(e) => setCommuneFiltre(e.target.value)}
                className="w-full pl-10 pr-3 py-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
              className="md:col-span-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm py-3.5 px-5 rounded-2xl transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span>Trouver</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCommuneFiltre("")}
              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                communeFiltre === ""
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300"
              }`}
            >
              Tout Abidjan
            </button>

            {communesAffichees.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCommuneFiltre(communeFiltre === c ? "" : c)}
                className={`text-xs font-bold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                  communeFiltre === c
                    ? "bg-emerald-700 text-white border-emerald-700"
                    : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300"
                }`}
              >
                {c}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setVoirToutesCommunes(!voirToutesCommunes)}
              className="text-xs font-extrabold text-emerald-700 hover:underline px-2 py-1 cursor-pointer"
            >
              {voirToutesCommunes ? "Réduire" : "+8 communes"}
            </button>
          </div>
        </div>
      </section>
      {categoriesInitiales.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-7 pb-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              Explorer par catégorie
            </h2>
            {categorieFiltre !== null && (
              <button
                type="button"
                onClick={() => setCategorieFiltre(null)}
                className="text-xs font-bold text-rose-700 hover:underline cursor-pointer"
              >
                Effacer le filtre
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 snap-x">
            {categoriesInitiales.map((cat) => {
              const Icone = iconeCategorie(cat.nom);
              const actif = categorieFiltre === Number(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategorieFiltre(actif ? null : Number(cat.id))}
                  className={`snap-start shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border text-left transition cursor-pointer ${
                    actif
                      ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                      : "bg-white hover:bg-emerald-50/60 text-slate-800 border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      actif ? "bg-white/20 text-white" : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    <Icone className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-extrabold whitespace-nowrap">
                    {cat.nom}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {annoncesALaUne.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Star className="w-4 h-4 fill-amber-500" />
              </span>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Sélection À la une
                </h2>
                <p className="text-xs text-slate-600">
                  Annonces mises en avant à Abidjan
                </p>
              </div>
            </div>
            <Link
              href="/annonces"
              className="text-xs sm:text-sm font-extrabold text-emerald-700 hover:underline"
            >
              Tout voir →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {annoncesALaUne.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        </section>
      )}
      <section className="max-w-6xl mx-auto px-4 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            Bonnes affaires récentes ({annoncesFiltrees.length})
          </h2>

          <div className="flex items-center gap-3">
            <Link
              href="/annonces"
              className="text-xs sm:text-sm font-extrabold text-emerald-700 hover:underline"
            >
              Catalogue complet →
            </Link>
            <Link
              href="/publier"
              className="inline-flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl transition shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Vendre un article</span>
            </Link>
          </div>
        </div>

        {annoncesFiltrees.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center">
            <p className="text-sm font-bold text-slate-700">
              Aucune annonce ne correspond à ce filtre pour le moment.
            </p>
            <button
              type="button"
              onClick={() => {
                setCommuneFiltre("");
                setCategorieFiltre(null);
              }}
              className="mt-3 bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {annoncesFiltrees.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}