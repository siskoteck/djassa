"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export function TrackerVisite() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) return;

    try {
      const aujourdhui = new Date().toISOString().slice(0, 10);
      const cleStockage = "visiteur_anon_id";
      let vid = window.localStorage.getItem(cleStockage);
      if (!vid) {
        vid =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
        window.localStorage.setItem(cleStockage, vid);
      }

      const cleDejaVu = `vu_${aujourdhui}_${pathname}`;
      if (window.sessionStorage.getItem(cleDejaVu)) return;
      window.sessionStorage.setItem(cleDejaVu, "1");

      supabase
        .from("visites_quotidiennes")
        .upsert(
          [{ date_jour: aujourdhui, visiteur_hash: vid, chemin: pathname.slice(0, 250) }],
          { onConflict: "date_jour,visiteur_hash,chemin", ignoreDuplicates: true }
        )
        .then(() => {});
    } catch {
      // Ignore les blocages de stockage privé
    }
  }, [pathname]);

  return null;
}