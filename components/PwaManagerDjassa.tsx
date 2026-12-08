"use client";

import { useEffect } from "react";

export function PwaManagerDjassa() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let rechargementEnCours = false;

    const gererChangementController = () => {
      if (rechargementEnCours) return;
      rechargementEnCours = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      gererChangementController
    );

    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        // Si un worker est déjà en attente, l'activer immédiatement
        if (reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
        }

        reg.addEventListener("updatefound", () => {
          const nouveauWorker = reg.installing;
          if (!nouveauWorker) return;
          nouveauWorker.addEventListener("statechange", () => {
            if (
              nouveauWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              nouveauWorker.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });

        // Vérifier les mises à jour à chaque retour sur l'application PWA
        const verifierMiseAJour = () => {
          if (document.visibilityState === "visible") {
            reg.update().catch(() => {});
          }
        };

        document.addEventListener("visibilitychange", verifierMiseAJour);
        window.addEventListener("focus", verifierMiseAJour);
      })
      .catch(() => {});

    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        gererChangementController
      );
    };
  }, []);

  return null;
}