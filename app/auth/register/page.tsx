"use client";
import { normaliserNumeroCI, resoudreEmailIdentifiantDjassa } from "@/lib/identite";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { BoutonGoogleDjassa } from "@/components/auth/BoutonGoogleDjassa";
import { COMMUNES_ABIDJAN } from "@/lib/constantes";



export default function RegisterDjassaPage() {
  const router = useRouter();
  const [modeIdentifiant, setModeIdentifiant] = useState<"whatsapp" | "email">("whatsapp");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [commune, setCommune] = useState("Treichville");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [afficherConfirmMdp, setAfficherConfirmMdp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");

    if (password !== confirmPassword) {
      setErreur("Les deux mots de passe ne correspondent pas. Vérifiez votre saisie.");
      return;
    }

    const telNettoye = telephone.trim();
    const digits = normaliserNumeroCI(telNettoye);
    if (digits.length < 10) {
      setErreur("Veuillez saisir un numéro WhatsApp valide à 10 chiffres (ex: 07 00 00 00 00).");
      return;
    }

    const emailFinal =
      modeIdentifiant === "email" && email.trim()
        ? email.trim().toLowerCase()
        : `${digits}@whatsapp.djassa.ci`;

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: emailFinal,
      password,
      options: {
        data: {
          nom: nom.trim(),
          telephone: telNettoye,
          commune,
        },
      },
    });

    if (error) {
      setErreur(
        error.message.toLowerCase().includes("already registered")
          ? "Ce numéro WhatsApp ou cet e-mail possède déjà un compte. Connectez-vous."
          : error.message
      );
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("utilisateurs").upsert(
        [
          {
            id: data.user.id,
            nom: nom.trim(),
            telephone: telNettoye,
            email: emailFinal,
            commune,
          },
        ],
        { onConflict: "id" }
      );
    }

    try { localStorage.setItem("djassa-tuto-post-inscription", "vendeur"); window.dispatchEvent(new Event("djassa-ouvrir-tuto")); } catch {}
    router.push("/mon-compte");
    router.refresh();
  }
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">
            GRATUIT • ABIDJAN
          </span>
          <h1 className="text-2xl font-black text-gray-900 mt-2">
            Créer mon compte <span className="text-emerald-600">DJASSA</span>
          </h1>
          <div className="mt-2"><Link href="/qr-inscription" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-full transition">📱 Afficher le QR Code d&apos;inscription</Link></div><p className="text-xs sm:text-sm text-gray-600 mt-2">
            Inscrivez-vous avec votre numéro WhatsApp ou votre adresse e-mail.
          </p>
        </div>

        <BoutonGoogleDjassa libelle="S'inscrire avec Google" />
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label htmlFor="field-page-1" className="block text-xs font-bold text-gray-700 mb-1">
              Nom ou nom de boutique *
            </label>
            <input id="field-page-1"
              type="text"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex: Koné Ibrahim ou Boutique Treichville"
              className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="field-page-2" className="block text-xs font-bold text-gray-700 mb-1">
                Numéro WhatsApp *
              </label>
              <input id="field-page-2"
                type="tel"
                required
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="07 00 00 00 00"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="field-page-3" className="block text-xs font-bold text-gray-700 mb-1">
                Commune *
              </label>
              <select id="field-page-3"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm bg-white"
              >
                {COMMUNES_ABIDJAN.map((c: string) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-700 font-semibold">
              Ce numéro remplira automatiquement votre contact WhatsApp.
            </span>
            <button
              type="button"
              onClick={() =>
                setModeIdentifiant((m) => (m === "whatsapp" ? "email" : "whatsapp"))
              }
              className="text-xs font-bold text-emerald-700 hover:underline shrink-0 ml-2"
            >
              {modeIdentifiant === "whatsapp" ? "+ Ajouter un e-mail" : "WhatsApp seul"}
            </button>
          </div>

          {modeIdentifiant === "email" && (
            <div>
              <label htmlFor="field-page-4" className="block text-xs font-bold text-gray-700 mb-1">
                Adresse e-mail *
              </label>
              <input id="field-page-4"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="field-page-5" className="block text-xs font-bold text-gray-700 mb-1">
              Mot de passe (6 caractères min.) *
            </label>
            <div className="relative">
              <input id="field-page-5"
                type={afficherMdp ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choisissez un mot de passe"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl pl-4 pr-12 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setAfficherMdp((v) => !v)}
                className="absolute inset-y-0 right-0 px-3.5 flex items-center text-xs font-bold text-gray-500 hover:text-emerald-700"
              >
                {afficherMdp ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="field-page-6" className="block text-xs font-bold text-gray-700 mb-1">
              Confirmer le mot de passe *
            </label>
            <div className="relative">
              <input id="field-page-6"
                type={afficherConfirmMdp ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Retapez le même mot de passe"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl pl-4 pr-12 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setAfficherConfirmMdp((v) => !v)}
                className="absolute inset-y-0 right-0 px-3.5 flex items-center text-xs font-bold text-gray-500 hover:text-emerald-700"
              >
                {afficherConfirmMdp ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {erreur && (
            <div className="text-red-600 text-xs bg-red-50 border border-red-200 p-3 rounded-xl">
              {erreur}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition disabled:opacity-50 shadow-sm"
          >
            {loading ? "Création du compte..." : "Créer mon compte DJASSA"}
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm text-gray-600 mt-6">
          Déjà inscrit ?{" "}
          <Link
            href="/connexion"
            className="text-emerald-700 font-bold hover:underline"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
