"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Smartphone, Share, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  activerPushDjassa,
  desactiverPush,
  detecterPlateforme,
  verifierAbonnementPush,
} from "@/lib/pushDjassa";

interface GestionAlertesPushProps {
  userId?: string;
}

export function GestionAlertesPush({ userId }: GestionAlertesPushProps) {
  const [actif, setActif] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [needsIosInstall, setNeedsIosInstall] = useState(false);
  const [permissionBloquee, setPermissionBloquee] = useState(false);

  useEffect(() => {
    const info = detecterPlateforme();
    setNeedsIosInstall(info.needsIosInstall);

    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionBloquee(Notification.permission === "denied");
    }

    verifierAbonnementPush().then((isSub) => {
      setActif(isSub);
      setChargement(false);
    });
  }, []);

  async function handleToggle() {
    if (!userId || chargement) return;
    setChargement(true);

    try {
      if (actif) {
        await desactiverPush(userId);
        setActif(false);
        toast.success("Notifications désactivées sur cet appareil.");
      } else {
        const res = await activerPushDjassa(userId);
        if (res.ok) {
          setActif(true);
          toast.success("Notifications activées sur cet appareil !");
        } else if (res.reason === "ios_install_required") {
          setNeedsIosInstall(true);
          toast.info("Ajoutez d'abord l'application sur votre écran d'accueil.");
        } else if (res.reason === "denied") {
          setPermissionBloquee(true);
          toast.error("Autorisation bloquée dans les réglages de votre navigateur.");
        } else {
          toast.error("Impossible d'activer les notifications sur ce navigateur.");
        }
      }
    } finally {
      setChargement(false);
    }
  }

  if (!userId) return null;

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl shrink-0 bg-emerald-50 text-emerald-600">
            {actif ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
          </div>

          <div>
            <h3 className="text-base font-bold text-gray-900">
              Alertes et notifications Push
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-gray-600 leading-relaxed">
              Soyez prévenu en direct lorsqu&apos;une annonce correspond à votre recherche, baisse de prix, ou qu&apos;il est temps de republier votre annonce.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={actif}
          disabled={chargement || needsIosInstall || permissionBloquee}
          onClick={handleToggle}
          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed ${
            actif ? "bg-emerald-600" : "bg-gray-300"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
              actif ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
        {actif ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
            Alertes activées sur cet appareil
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-gray-500">
            <Smartphone className="w-4 h-4" />
            Alertes désactivées sur cet appareil
          </span>
        )}
      </div>

      {needsIosInstall && (
        <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          <p className="font-semibold flex items-center gap-1.5">
            <Share className="w-4 h-4 shrink-0" />
            Installation requise sur iPhone / iPad :
          </p>
          <p className="mt-1 leading-relaxed">
            Appuyez sur le bouton <strong>Partager</strong> en bas de Safari, puis choisissez{" "}
            <strong>« Sur l&apos;écran d&apos;accueil »</strong>. Ouvrez ensuite l&apos;application depuis votre écran d&apos;accueil pour activer les alertes.
          </p>
        </div>
      )}

      {permissionBloquee && (
        <div className="mt-3 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Les notifications sont bloquées pour ce site. Cliquez sur l&apos;icône de cadenas (ou réglages) dans la barre d&apos;adresse de votre navigateur pour les autoriser à nouveau.
          </p>
        </div>
      )}
    </section>
  );
}
