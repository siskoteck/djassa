"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export function BoutonGoogleDjassa({
  libelle = "Continuer avec Google",
}: {
  libelle?: string;
}) {
  const [chargement, setChargement] = useState(false);
  const [erreurGoogle, setErreurGoogle] = useState("");

  async function connecterAvecGoogle() {
    if (chargement) return;
    setChargement(true);
    setErreurGoogle("");

    try {
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://vercel.app";

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setErreurGoogle(error.message);
        setChargement(false);
      }
    } catch {
      setErreurGoogle("Impossible de lancer la connexion Google.");
      setChargement(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={connecterAvecGoogle}
        disabled={chargement}
        className="w-full h-11 bg-white hover:bg-gray-50 disabled:opacity-70 text-gray-900 border border-gray-300 font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2.5 shadow-2xs cursor-pointer"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.275c0-.85-.075-1.675-.215-2.475H12v4.685h6.445c-.28 1.49-1.125 2.755-2.395 3.6v2.99h3.875c2.265-2.085 3.565-5.16 3.565-8.8Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.955-1.075 7.94-2.925l-3.875-2.99c-1.075.72-2.45 1.15-4.065 1.15-3.125 0-5.77-2.11-6.715-4.945H1.28v3.085C3.255 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.285 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.625H1.28A11.98 11.98 0 0 0 0 12c0 1.935.465 3.765 1.28 5.375l4.005-3.085Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.765c1.76 0 3.34.605 4.585 1.795l3.435-3.435C17.95 1.19 15.235 0 12 0 7.31 0 3.255 2.7 1.28 6.625l4.005 3.085C6.23 6.875 8.875 4.765 12 4.765Z"
          />
        </svg>
        <span>{chargement ? "Redirection vers Google..." : libelle}</span>
      </button>

      {erreurGoogle && (
        <p className="text-xs text-red-600 text-center font-medium">
          {erreurGoogle}
        </p>
      )}

      <div className="relative py-2 flex items-center">
        <div className="flex-grow border-t border-gray-200" />
        <span className="shrink mx-3 text-[11px] font-medium uppercase tracking-wider text-gray-400">
          ou avec votre numéro / e-mail
        </span>
        <div className="flex-grow border-t border-gray-200" />
      </div>
    </div>
  );
}