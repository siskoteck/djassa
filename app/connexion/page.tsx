"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ConnexionDjassaPage() {
  const router = useRouter();
  const [identifiant, setIdentifiant] = useState("");
  const [password, setPassword] = useState("");
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [envoiReset, setEnvoiReset] = useState(false);
  const [erreur, setErreur] = useState("");
  const [infoReset, setInfoReset] = useState("");
  const [secoursWhatsAppReset, setSecoursWhatsAppReset] = useState("");

  async function resoudreEmail(saisie: string): Promise<string | null> {
    const valeur = saisie.trim();
    if (valeur.includes("@")) {
      return valeur.toLowerCase();
    }

    const chiffresSaisis = valeur.replace(/\D/g, "");
    if (chiffresSaisis.length < 8) return null;

    const { data: emailRpc } = await supabase.rpc("resoudre_email_par_telephone", {
      p_chiffres: chiffresSaisis,
    });

    if (typeof emailRpc === "string" && emailRpc) return emailRpc;
    const norm =
      chiffresSaisis.startsWith("225") && chiffresSaisis.length >= 13
        ? chiffresSaisis
        : chiffresSaisis.length === 10
        ? "225" + chiffresSaisis
        : chiffresSaisis;
    return `${norm}@whatsapp.djassa.ci`;
  }

  async function handleConnexion(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErreur("");
    setInfoReset("");
    setSecoursWhatsAppReset("");

    const emailFinal = await resoudreEmail(identifiant);

    if (!emailFinal) {
      setErreur(
        "Aucun compte trouvé avec ce numéro de téléphone. Essayez avec votre adresse e-mail."
      );
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: emailFinal,
      password,
    });

    if (error) {
      setErreur("Identifiant ou mot de passe incorrect.");
      setLoading(false);
      return;
    }

    router.push("/mon-compte");
    router.refresh();
  }
  async function handleMotDePasseOublie() {
    if (envoiReset) return;
    setErreur("");
    setInfoReset("");
    setSecoursWhatsAppReset("");

    const emailFinal = await resoudreEmail(identifiant);
    if (!emailFinal) {
      setErreur(
        "Saisissez votre adresse e-mail ou votre numéro de téléphone enregistré ci-dessus."
      );
      return;
    }

    if (emailFinal.endsWith("@whatsapp.djassa.ci")) {
      setErreur(
        "Ce compte est lié à un numéro WhatsApp sans adresse e-mail. Cliquez ci-dessous pour réinitialiser votre mot de passe via WhatsApp."
      );
      setSecoursWhatsAppReset(identifiant.trim() || emailFinal);
      return;
    }

    setEnvoiReset(true);
    const { error } = await supabase.auth.resetPasswordForEmail(emailFinal, {
      redirectTo: `${window.location.origin}/reinitialiser-mot-de-passe`,
    });
    setEnvoiReset(false);

    if (error) {
      const msgLower = (error.message || "").toLowerCase();
      if (msgLower.includes("recovery email") || msgLower.includes("rate limit") || msgLower.includes("smtp")) {
        setErreur("L'envoi automatique par e-mail est temporairement saturé. Utilisez le bouton WhatsApp ci-dessous pour réinitialiser votre accès immédiatement.");
        setSecoursWhatsAppReset(emailFinal);
      } else {
        setErreur("Impossible d'envoyer l'e-mail de récupération : " + error.message);
        setSecoursWhatsAppReset(emailFinal);
      }
    } else {
      setInfoReset(
        `Un lien de réinitialisation vient d'être envoyé à ${emailFinal}. Vérifiez aussi vos spams.`
      );
    }
  }
  const baseWa = ["https://wa", "me/22507249678"].join(".");
  const lienWhatsAppSecours = secoursWhatsAppReset
    ? `${baseWa}?text=${encodeURIComponent(
        "Bonjour équipe DJASSA Abidjan, j'ai besoin de réinitialiser le mot de passe de mon compte : " +
          secoursWhatsAppReset
      )}`
    : "";

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">
            ESPACE VENDEUR & ACHETEUR
          </span>
          <h1 className="text-2xl font-black text-gray-900 mt-2">
            Connexion <span className="text-emerald-600">DJASSA</span>
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Connectez-vous avec votre e-mail ou votre numéro de téléphone.
          </p>
        </div>

        <form onSubmit={handleConnexion} className="space-y-4">
          <div>
            <label htmlFor="field-page-1" className="block text-xs font-bold text-gray-700 mb-1">
              Adresse e-mail ou Numéro de téléphone *
            </label>
            <input
              id="field-page-1"
              type="text"
              required
              value={identifiant}
              onChange={(e) => setIdentifiant(e.target.value)}
              placeholder="Ex: 07 00 00 00 00 ou vous@exemple.com"
              className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="field-page-2" className="block text-xs font-bold text-gray-700 mb-1">
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="field-page-2"
                type={afficherMdp ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl pl-4 pr-12 py-2.5 text-sm"
              />
              <button
                type="button"
                aria-label={afficherMdp ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                onClick={() => setAfficherMdp((v) => !v)}
                className="absolute inset-y-0 right-0 px-3.5 flex items-center text-xs font-bold text-gray-500 hover:text-emerald-700"
              >
                {afficherMdp ? "🙈" : "👁️"}
              </button>
            </div>
            <div className="flex justify-end mt-1.5">
              <button
                type="button"
                disabled={envoiReset}
                onClick={handleMotDePasseOublie}
                className="text-xs font-bold text-emerald-700 hover:underline disabled:opacity-50"
              >
                {envoiReset ? "Envoi du lien…" : "Mot de passe oublié ?"}
              </button>
            </div>
          </div>

          {erreur && (
            <div className="text-red-600 text-xs bg-red-50 border border-red-200 p-3 rounded-xl">
              {erreur}
            </div>
          )}

          {lienWhatsAppSecours && (
            <div className="mt-3">
              <a
                href={lienWhatsAppSecours}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl transition shadow-xs"
              >
                <span>💬</span>
                <span>Réinitialiser mon accès via WhatsApp DJASSA</span>
              </a>
            </div>
          )}

          {infoReset && (
            <div className="text-emerald-800 text-xs bg-emerald-50 border border-emerald-200 p-3 rounded-xl font-semibold">
              ✅ {infoReset}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition disabled:opacity-50 shadow-sm"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm text-gray-600 mt-6">
          Pas encore de compte ?{" "}
          <Link
            href="/auth/register"
            className="text-emerald-700 font-bold hover:underline"
          >
            Créer un compte gratuit
          </Link>
        </p>
      </div>
    </div>
  );
}