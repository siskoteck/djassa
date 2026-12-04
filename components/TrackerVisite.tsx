"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export function TrackerVisite() {
  const pathname = usePathname();

  useEffect(() => {
    const cleSession = "djassa_visite_" + (pathname || "/");
    if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(cleSession)) {
      return;
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(cleSession, "1");
    }
    supabase.rpc("enregistrer_visite_securisee", { p_page: pathname || "/" }).then(() => {});
  }, [pathname]);

  return null;
}
