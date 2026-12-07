"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HelpCircle,
  X,
  Search,
  Heart,
  MessageCircle,
  ShieldCheck,
  Plus,
  Camera,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
} from "lucide-react";

const ETAPES_VENDEUR = [
  {
    titre: "1. Publiez votre annonce gratuitement",
    desc: "Appuyez sur le bouton vert « + Vendre » en haut ou au centre en bas sur mobile pour mettre un article en ligne en 30 secondes.",
    icon: Plus,
    lien: "/publier",
    cta: "Publier un article maintenant",
  },
  {
    titre: "2. Ajoutez jusqu'à 8 photos nettes",
    desc: "Prenez des photos claires à la lumière du jour (et une courte vidéo si possible) : les annonces avec belles photos se vendent 3x plus vite.",
    icon: Camera,
    lien: "/publier",
    cta: "Commencer une annonce",
  },
  {
    titre: "3. Recevez les acheteurs sur WhatsApp",
    desc: "Indiquez votre prix en FCFA, votre commune et votre numéro WhatsApp : les clients d'Abidjan vous écrivent directement sans commission.",
    icon: MessageCircle,
    lien: "/mes-annonces",
    cta: "Gérer mes annonces",
  },
  {
    titre: "4. Vendez en main propre en sécurité",
    desc: "Donnez rendez-vous dans un lieu public de votre commune (Treichville, Cocody, Yopougon, Marcory...) et encaissez à la remise du produit.",
    icon: Sparkles,
    lien: "/annonces",
    cta: "Voir le marché DJASSA",
  },
];

const ETAPES_ACHETEUR = [
  {
    titre: "1. Recherchez par produit ou commune",
    desc: "Tapez ce que vous cherchez (iPhone, Split, Voiture, Robe...) ou filtrez directement par commune et par catégorie sur l'accueil.",
    icon: Search,
    lien: "/annonces",
    cta: "Explorer le catalogue",
  },
  {
    titre: "2. Sauvegardez vos coups de cœur",
    desc: "Appuyez sur le cœur en haut d'une annonce pour la garder dans vos Favoris et comparer les prix en FCFA.",
    icon: Heart,
    lien: "/favoris",
    cta: "Voir mes favoris",
  },
  {
    titre: "3. Discutez en direct avec le vendeur",
    desc: "Cliquez sur le bouton WhatsApp de l'annonce pour poser vos questions et convenir du prix et du lieu de rencontre.",
    icon: MessageCircle,
    lien: "/annonces",
    cta: "Parcourir les offres",
  },
  {
    titre: "4. Contrôlez l'article avant de payer",
    desc: "Privilégiez toujours la remise en main propre dans votre commune et vérifiez l'état de l'article avant tout règlement.",
    icon: ShieldCheck,
    lien: "/annonces",
    cta: "C'est parti !",
  },
];
export function TutorielInAppDjassa() {
  const [ouvert, setOuvert] = useState(false);
  const [profil, setProfil] = useState<"vendeur" | "acheteur">("vendeur");
  const [etape, setEtape] = useState(0);
  const [monte, setMonte] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMonte(true);
  }, []);

  useEffect(() => {
    function verifierOuvertureAuto() {
      try {
        if (window.location.pathname.startsWith("/auth/")) return;
        const params = new URLSearchParams(window.location.search);
        const flag = localStorage.getItem("djassa-tuto-post-inscription");
        if (params.get("bienvenue") === "1" || flag) {
          setProfil(flag === "acheteur" ? "acheteur" : "vendeur");
          setEtape(0);
          setOuvert(true);
          localStorage.removeItem("djassa-tuto-post-inscription");
          if (params.has("bienvenue")) {
            params.delete("bienvenue");
            const propre = params.toString();
            window.history.replaceState({}, "", `${window.location.pathname}${propre ? `?${propre}` : ""}`);
          }
        }
      } catch {}
    }

    verifierOuvertureAuto();
    window.addEventListener("djassa-ouvrir-tuto", verifierOuvertureAuto);
    return () => window.removeEventListener("djassa-ouvrir-tuto", verifierOuvertureAuto);
  }, [pathname]);

  const liste = profil === "vendeur" ? ETAPES_VENDEUR : ETAPES_ACHETEUR;
  const courante = liste[etape];
  const Icone = courante.icon;

  function changerProfil(nouveau: "vendeur" | "acheteur") {
    setProfil(nouveau);
    setEtape(0);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setEtape(0);
          setOuvert(true);
        }}
        aria-label="Guide d'utilisation DJASSA"
        title="Comment utiliser DJASSA Abidjan ?"
        className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-gray-700 text-emerald-700 dark:text-emerald-300 flex items-center justify-center transition cursor-pointer shrink-0"
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {monte && ouvert && createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setOuvert(false)}
              aria-label="Fermer le guide"
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 dark:hover:text-white p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1">
              Guide rapide • DJASSA Abidjan
            </span>
            <h2 className="text-lg font-black text-gray-900 dark:text-white">
              Comment ça marche ?
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-1.5 bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => changerProfil("vendeur")}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  profil === "vendeur"
                    ? "bg-white dark:bg-gray-900 text-emerald-700 dark:text-emerald-300 shadow-2xs"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                Je veux vendre
              </button>
              <button
                type="button"
                onClick={() => changerProfil("acheteur")}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  profil === "acheteur"
                    ? "bg-white dark:bg-gray-900 text-emerald-700 dark:text-emerald-300 shadow-2xs"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                Je cherche un article
              </button>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-1.5">
              {liste.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Étape ${idx + 1}`}
                  onClick={() => setEtape(idx)}
                  className={`h-1.5 rounded-full transition cursor-pointer ${
                    idx <= etape ? "bg-emerald-700" : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              ))}
            </div>

            <div className="mt-4 bg-emerald-50/70 dark:bg-gray-800/80 border border-emerald-200/80 dark:border-gray-700 rounded-2xl p-4">
              <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center mb-3 shadow-xs">
                <Icone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-gray-900 dark:text-white">
                {courante.titre}
              </h3>
              <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 mt-1.5 leading-relaxed">
                {courante.desc}
              </p>

              <Link
                href={courante.lien}
                onClick={() => setOuvert(false)}
                className="mt-4 inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl transition"
              >
                <span>{courante.cta}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEtape((e) => Math.max(0, e - 1))}
                disabled={etape === 0}
                className="inline-flex items-center gap-1 text-xs font-bold text-gray-600 dark:text-gray-300 disabled:opacity-40 px-3 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Précédent</span>
              </button>

              <span className="text-xs font-bold text-gray-500">
                Étape {etape + 1} / {liste.length}
              </span>

              {etape < liste.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setEtape((e) => Math.min(liste.length - 1, e + 1))}
                  className="inline-flex items-center gap-1 bg-gray-900 dark:bg-emerald-700 text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
                >
                  <span>Suivant</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOuvert(false)}
                  className="inline-flex items-center gap-1 bg-emerald-700 text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>C&apos;est compris !</span>
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}