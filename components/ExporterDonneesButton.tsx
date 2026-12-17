"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export function ExporterDonneesButton() {
  const [exportEnCours, setExportEnCours] = useState(false);

  async function handleExporterDonnees() {
    try {
      setExportEnCours(true);
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;

      if (!user) {
        toast.error("Vous devez être connecté pour exporter vos données.");
        return;
      }

      const [resProfil, resAnnonces, resAlertes, resFavoris, resNotifs] =
        await Promise.all([
          supabase.from("utilisateurs").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("annonces").select("*").eq("user_id", user.id),
          supabase.from("alertes_recherches").select("*").eq("user_id", user.id),
          supabase.from("favoris_annonces").select("*").eq("user_id", user.id),
          supabase
            .from("notifications")
            .select("id, type, title, body, link, read_at, created_at")
            .eq("user_id", user.id),
        ]);
// --- FIN PARTIE 1 / 3 — PARTIE 1 OK ---
      const archiveArtci = {
        plateforme: "DJASSA Abidjan",
        conformite: "Loi n° 2013-450 relative à la protection des données personnelles (ARTCI - Côte d'Ivoire)",
        date_export: new Date().toISOString(),
        compte: {
          id: user.id,
          email: user.email,
          cree_le: user.created_at,
          metadonnees: user.user_metadata,
        },
        profil_utilisateur: resProfil.data || null,
        annonces_publiees: resAnnonces.data || [],
        alertes_recherches: resAlertes.data || [],
        favoris: resFavoris.data || [],
        notifications: resNotifs.data || [],
      };

      const blob = new Blob([JSON.stringify(archiveArtci, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = `mes-donnees-djassa-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(lien);
      lien.click();
      document.body.removeChild(lien);
      URL.revokeObjectURL(url);

      toast.success("Vos données personnelles DJASSA ont été téléchargées.");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur inconnue";
      toast.error("Impossible d'exporter vos données : " + message);
    } finally {
      setExportEnCours(false);
    }
  }
// --- FIN PARTIE 2 / 3 — PARTIE 2 OK ---
  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-3xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 className="text-base font-extrabold text-gray-900 dark:text-slate-100">
          Exporter mes données personnelles
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-300 mt-1">
          Téléchargez une copie complète de votre profil, vos annonces et vos alertes au format JSON (Droit d&apos;accès ARTCI).
        </p>
      </div>

      <button
        type="button"
        onClick={handleExporterDonnees}
        disabled={exportEnCours}
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-800 dark:text-slate-100 text-xs sm:text-sm font-bold disabled:opacity-50 transition shrink-0 cursor-pointer"
      >
        <Download className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
        <span>{exportEnCours ? "Exportation..." : "Télécharger mes données"}</span>
      </button>
    </div>
  );
}
// --- FIN PARTIE 3 / 3 — PARTIE 3 OK ---
