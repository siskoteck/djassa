"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ReinitialiserMotDePasseDjassaPage() {
  const router = useRouter();
  const [nouveauMdp, setNouveauMdp] = useState("");
  const [confirmationMdp, setConfirmationMdp] = useState("");
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [sessionPrete, setSessionPrete] = useState(false);
  const [verificationEnCours, setVerificationEnCours] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState(false);

  useEffect(() => {
    let actif = true;

    async function verifierLienRecuperation() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      }

      const { data } = await supabase.auth.getSession();
      if (!actif) return;

      if (data.session) {
        setSessionPrete(true);
      }
      setVerificationEnCours(false);
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!actif) return;
      if (event === "PASSWORD_RECOVERY" || Boolean(session)) {
        setSessionPrete(true);
        setVerificationEnCours(false);
      }
    });

    verifierLienRecuperation();

    return () => {
      actif = false;
      listener.subscription.unsubscribe();
    };
  }, []);
  async function handleNouveauMotDePasse(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");

    if (nouveauMdp.length < 6) {
      setErreur("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (nouveauMdp !== confirmationMdp) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setEnregistrement(true);
    const { error } = await supabase.auth.updateUser({
      password: nouveauMdp,
    });
    setEnregistrement(false);

    if (error) {
      setErreur("Impossible de modifier le mot de passe : " + error.message);
      return;
    }

    setSucces(true);
    setTimeout(() => {
      router.push("/mon-compte");
      router.refresh();
    }, 2000);
  }
  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">
            SÉCURITÉ COMPTE DJASSA
          </span>
          <h1 className="text-2xl font-black text-gray-900 mt-2">
            Nouveau mot de passe
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Choisissez un nouveau mot de passe sécurisé pour votre compte.
          </p>
        </div>

        {verificationEnCours ? (
          <p className="text-center text-sm text-gray-500 py-6">
            Vérification du lien de récupération…
          </p>
        ) : succes ? (
          <div className="text-emerald-800 text-xs sm:text-sm bg-emerald-50 border border-emerald-200 p-4 rounded-xl font-semibold text-center">
            ✅ Votre mot de passe a été mis à jour ! Redirection vers votre espace…
          </div>
        ) : !sessionPrete ? (
          <div className="space-y-4 text-center">
            <div className="text-amber-900 text-xs bg-amber-50 border border-amber-200 p-3.5 rounded-xl">
              Ce lien de réinitialisation a expiré ou a déjà été utilisé.
            </div>
            <Link
              href="/connexion"
              className="inline-block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition"
            >
              Demander un nouveau lien
            </Link>
          </div>
        ) : (
          <form onSubmit={handleNouveauMotDePasse} className="space-y-4">
            <div>
              <label
                htmlFor="nouveau-mdp-reset"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                Nouveau mot de passe (min. 6 caractères) *
              </label>
              <div className="relative">
                <input
                  id="nouveau-mdp-reset"
                  type={afficherMdp ? "text" : "password"}
                  required
                  minLength={6}
                  value={nouveauMdp}
                  onChange={(e) => setNouveauMdp(e.target.value)}
                  placeholder="Minimum 6 caractères"
                  className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl pl-4 pr-12 py-2.5 text-sm"
                />
                <button
                  type="button"
                  aria-label={afficherMdp ? "Masquer" : "Afficher"}
                  onClick={() => setAfficherMdp((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3.5 flex items-center text-xs font-bold text-gray-500 hover:text-emerald-700"
                >
                  {afficherMdp ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-mdp-reset"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                Confirmer le nouveau mot de passe *
              </label>
              <input
                id="confirm-mdp-reset"
                type={afficherMdp ? "text" : "password"}
                required
                minLength={6}
                value={confirmationMdp}
                onChange={(e) => setConfirmationMdp(e.target.value)}
                placeholder="Retapez le mot de passe"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            {erreur && (
              <div className="text-red-600 text-xs bg-red-50 border border-red-200 p-3 rounded-xl">
                {erreur}
              </div>
            )}

            <button
              type="submit"
              disabled={enregistrement}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition disabled:opacity-50 shadow-sm"
            >
              {enregistrement ? "Enregistrement…" : "Enregistrer le nouveau mot de passe"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}