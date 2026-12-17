"use client";

import { useEffect, useState } from "react";
import { Smartphone, Monitor, X, Share, MoreVertical } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const CLE_FERMETURE = "djassa_banniere_pwa_fermee_le";
const DUREE_MASQUAGE_MS = 14 * 24 * 60 * 60 * 1000;

export function BanniereInstallationPWA() {
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [guidePlateforme, setGuidePlateforme] = useState<
    "iphone" | "android" | "ordinateur" | null
  >(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const estDejaInstalle =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (estDejaInstalle) return;

    const fermeeLe = Number(localStorage.getItem(CLE_FERMETURE) || "0");
    if (fermeeLe && Date.now() - fermeeLe < DUREE_MASQUAGE_MS) return;

    setVisible(true);

    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }

    function handleAppInstalled() {
      setVisible(false);
      setDeferredPrompt(null);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  function fermerBanniere() {
    if (typeof window !== "undefined") {
      localStorage.setItem(CLE_FERMETURE, String(Date.now()));
    }
    setVisible(false);
  }

  async function installerOuGuider(cible: "iphone" | "android" | "ordinateur") {
    if (cible !== "iphone" && deferredPrompt) {
      await deferredPrompt.prompt();
      const choix = await deferredPrompt.userChoice;
      if (choix.outcome === "accepted") {
        setVisible(false);
      }
      setDeferredPrompt(null);
      return;
    }
    setGuidePlateforme(cible);
  }

  if (!visible) return null;
  return (
    <>
      <div className="bg-[#FAFAF7] dark:bg-[#0B1220] border-b border-gray-200 dark:border-[#1F2937] px-4 py-3">
        <div className="max-w-7xl mx-auto rounded-2xl border border-emerald-200/90 dark:border-slate-700 bg-white dark:bg-[#1e293b] p-3.5 sm:px-5 sm:py-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 relative">
          <button
            type="button"
            onClick={fermerBanniere}
            aria-label="Fermer la bannière d'installation"
            className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start sm:items-center gap-3 pr-7 lg:pr-0">
            <div className="w-10 h-10 rounded-xl bg-[#15803D] text-white font-black text-base flex items-center justify-center shrink-0 shadow-2xs">
              D
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#1F2937] dark:text-slate-100">
                DJASSA sur ton écran d&apos;accueil
              </p>
              <p className="text-xs text-gray-600 dark:text-slate-300 mt-0.5">
                Un raccourci qui s&apos;ouvre comme une appli, sans store.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:pr-7">
            <button
              type="button"
              onClick={() => installerOuGuider("iphone")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 text-amber-800 dark:text-amber-300 text-xs font-bold transition cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>Ajouter sur iPhone</span>
            </button>

            <button
              type="button"
              onClick={() => installerOuGuider("android")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 text-[#15803D] dark:text-[#34D399] text-xs font-bold transition cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>Ajouter sur Android</span>
            </button>

            <button
              type="button"
              onClick={() => installerOuGuider("ordinateur")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 text-[#1F2937] dark:text-slate-200 text-xs font-bold transition cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" />
              <span>Ajouter sur Ordinateur</span>
            </button>
          </div>
        </div>
      </div>
      {guidePlateforme && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setGuidePlateforme(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-2xl bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-slate-700 p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-slate-100">
                {guidePlateforme === "iphone"
                  ? "Ajouter DJASSA sur iPhone (Safari)"
                  : guidePlateforme === "android"
                  ? "Ajouter DJASSA sur Android (Chrome)"
                  : "Installer DJASSA sur Ordinateur"}
              </h3>
              <button
                type="button"
                onClick={() => setGuidePlateforme(null)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {guidePlateforme === "iphone" && (
              <ol className="text-xs sm:text-sm text-gray-700 dark:text-slate-300 space-y-2.5 list-decimal pl-4">
                <li>
                  Ouvrez <strong>DJASSA</strong> dans le navigateur <strong>Safari</strong>.
                </li>
                <li className="flex items-center gap-1.5 flex-wrap">
                  Appuyez sur l&apos;icône <strong>Partager</strong> <Share className="w-4 h-4 inline text-[#15803D]" /> en bas de l&apos;écran.
                </li>
                <li>
                  Faites défiler vers le bas et touchez <strong>« Sur l&apos;écran d&apos;accueil »</strong>, puis <strong>Ajouter</strong>.
                </li>
              </ol>
            )}

            {guidePlateforme === "android" && (
              <ol className="text-xs sm:text-sm text-gray-700 dark:text-slate-300 space-y-2.5 list-decimal pl-4">
                <li className="flex items-center gap-1.5 flex-wrap">
                  Touchez le menu <strong>⋮ (3 points)</strong> <MoreVertical className="w-4 h-4 inline text-[#15803D]" /> en haut à droite de Chrome.
                </li>
                <li>
                  Sélectionnez <strong>« Ajouter à l&apos;écran d&apos;accueil »</strong> ou <strong>« Installer l&apos;application »</strong>.
                </li>
                <li>
                  Confirmez en appuyant sur <strong>Installer</strong>.
                </li>
              </ol>
            )}

            {guidePlateforme === "ordinateur" && (
              <ol className="text-xs sm:text-sm text-gray-700 dark:text-slate-300 space-y-2.5 list-decimal pl-4">
                <li>
                  Dans Chrome ou Edge, cliquez sur l&apos;icône <strong>Installer (écran avec flèche)</strong> tout à droite de la barre d&apos;adresse.
                </li>
                <li>
                  Ou ouvrez le menu du navigateur <strong>⋮ → Enregistrer et partager → Installer DJASSA</strong>.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setGuidePlateforme(null)}
              className="w-full bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-bold py-2.5 rounded-xl transition cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}