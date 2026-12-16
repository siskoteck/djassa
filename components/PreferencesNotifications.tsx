"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

const OPTIONS_DJASSA = [
  { key: "alerte_recherche", label: "Alertes de recherche", desc: "Nouvelles annonces correspondant à vos critères." },
  { key: "baisse_prix", label: "Baisses de prix sur vos favoris", desc: "Lorsqu'un vendeur réduit le prix d'un article enregistré." },
  { key: "nouvel_avis", label: "Nouveaux avis vendeur", desc: "Lorsqu'un acheteur laisse une note sur votre profil." },
  { key: "annonce_expire", label: "Rappels de republication (J+7)", desc: "Invitation à remonter vos annonces en tête de liste." },
];

export function PreferencesNotifications({ userId }: { userId?: string }) {
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    alerte_recherche: true,
    baisse_prix: true,
    nouvel_avis: true,
    annonce_expire: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("utilisateurs")
      .select("preferences_notifs")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.preferences_notifs) {
          setPrefs((prev) => ({ ...prev, ...data.preferences_notifs }));
        }
      });
  }, [userId]);

  async function togglePref(key: string) {
    if (!userId || saving) return;
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    setSaving(true);
    const { error } = await supabase
      .from("utilisateurs")
      .update({ preferences_notifs: next })
      .eq("id", userId);
    setSaving(false);
    if (!error) toast.success("Préférences enregistrées.");
  }

  async function viderHistorique() {
    if (!userId || !confirm("Supprimer tout votre historique de notifications ?")) return;
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("user_id", userId);
    if (!error) toast.success("Historique de notifications vidé.");
  }

  if (!userId) return null;

  return (
    <div className="mt-4 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#1e293b] p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#15803D]" />
          <h4 className="text-sm font-bold text-gray-900 dark:text-slate-100">
            Types d&apos;alertes reçues
          </h4>
        </div>
        <button
          type="button"
          onClick={viderHistorique}
          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Vider l&apos;historique
        </button>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-slate-700/70">
        {OPTIONS_DJASSA.map((opt) => (
          <div key={opt.key} className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-slate-100">
                {opt.label}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400">{opt.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(prefs[opt.key])}
              onChange={() => togglePref(opt.key)}
              className="h-4 w-4 accent-[#15803D] cursor-pointer shrink-0"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
