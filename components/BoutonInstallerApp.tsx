"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Download, Share, PlusSquare, X, QrCode, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function BoutonInstallerApp() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [monte, setMonte] = useState(false);
  useEffect(() => { setMonte(true); }, []);
  const [estInstalle, setEstInstalle] = useState(false);
  const [estIOS, setEstIOS] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setEstInstalle(true);
      return;
    }

    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setEstIOS(ios);

    const params = new URLSearchParams(window.location.search);
    if (params.get("install") === "1") {
      setModaleOuverte(true);
    }

    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  }, []);

  async function lancerInstallationNative() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choix = await deferredPrompt.userChoice;
    if (choix.outcome === "accepted") {
      setEstInstalle(true);
      setModaleOuverte(false);
    }
    setDeferredPrompt(null);
  }

  if (estInstalle) return null;

  return (
    <>
      <div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50/90 p-0.5 shadow-2xs">
        <button
          type="button"
          onClick={() => (deferredPrompt ? lancerInstallationNative() : setModaleOuverte(true))}
          title="Installer l'application DJASSA Abidjan"
          className="inline-flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold px-2.5 py-1 rounded-full transition cursor-pointer"
        >
          <Download className="w-3 h-3" />
          <span>App</span>
        </button>
        <Link
          href="/installer"
          title="QR Code d'installation DJASSA"
          aria-label="QR Code d'installation DJASSA"
          className="inline-flex items-center justify-center text-emerald-800 hover:bg-emerald-100 px-1.5 py-1 rounded-full transition"
        >
          <QrCode className="w-3.5 h-3.5" />
        </Link>
      </div>

      {monte && modaleOuverte && createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-md rounded-3xl border border-gray-200 p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setModaleOuverte(false)}
              aria-label="Fermer la fenêtre d'installation"
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-black text-base shadow-sm">
                DJASSA
              </div>
              <div>
                <h2 className="text-base font-extrabold text-gray-900">
                  Installer DJASSA Abidjan
                </h2>
                <p className="text-xs text-gray-600">
                  Achats &amp; bonnes affaires en 1 clic • Mode hors-ligne
                </p>
              </div>
            </div>

            {deferredPrompt ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-700 leading-relaxed">
                  Installez l&apos;application officielle <strong>DJASSA Abidjan</strong> sur votre téléphone en un seul clic (sans passer par le Play Store).
                </p>
                <button
                  type="button"
                  onClick={lancerInstallationNative}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm py-3.5 px-5 rounded-2xl transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Installer DJASSA maintenant</span>
                </button>
              </div>
            ) : estIOS ? (
              <ol className="space-y-2.5 text-xs sm:text-sm text-gray-700 bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
                <li className="flex items-center gap-2">
                  <Share className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>1. Appuyez sur le bouton <strong>Partager</strong> en bas de Safari.</span>
                </li>
                <li className="flex items-center gap-2">
                  <PlusSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>2. Choisissez <strong>Sur l&apos;écran d&apos;accueil</strong>.</span>
                </li>
                <li>3. Appuyez sur <strong>Ajouter</strong> en haut à droite.</li>
              </ol>
            ) : (
              <div className="space-y-2.5 text-xs sm:text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-2xl p-4">
                <p>
                  Dans le menu de votre navigateur (<strong>⋮</strong> en haut à droite), sélectionnez{" "}
                  <strong>« Ajouter à l&apos;écran d&apos;accueil »</strong> ou{" "}
                  <strong>« Installer l&apos;application »</strong>.
                </p>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
              <Link
                href="/installer"
                onClick={() => setModaleOuverte(false)}
                className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-1"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Afficher le QR Code d&apos;installation</span>
              </Link>
              <button
                type="button"
                onClick={() => setModaleOuverte(false)}
                className="text-gray-600 font-semibold hover:text-gray-900 cursor-pointer"
              >
                Plus tard
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}