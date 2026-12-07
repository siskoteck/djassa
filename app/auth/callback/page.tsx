"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthCallbackDjassaPage() {
  const router = useRouter();

  useEffect(() => {
    let actif = true;

    async function finaliserConnexionGoogle() {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (user) {
        const nomGoogle =
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split("@")[0] ||
          "Membre DJASSA";

        await supabase.from("utilisateurs").upsert(
          [
            {
              id: user.id,
              nom: String(nomGoogle).trim(),
              email: user.email || null,
              commune: "Treichville",
            },
          ],
          { onConflict: "id", ignoreDuplicates: true }
        );

        try {
          localStorage.setItem("djassa-tuto-post-inscription", "vendeur");
        } catch {}

        if (actif) {
          router.replace("/mon-compte?bienvenue=1");
          router.refresh();
        }
        return;
      }

      if (actif) {
        router.replace("/connexion");
      }
    }

    const timer = setTimeout(finaliserConnexionGoogle, 300);
    return () => {
      actif = false;
      clearTimeout(timer);
    };
  }, [router]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-9 h-9 border-4 border-[#047857] border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-sm font-semibold text-gray-800">
        Connexion avec Google en cours...
      </p>
      <p className="text-xs text-gray-500 mt-1">
        Préparation de votre espace DJASSA Abidjan
      </p>
    </div>
  );
}