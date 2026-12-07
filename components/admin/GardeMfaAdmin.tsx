"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, KeyRound, Smartphone } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function GardeMfaAdmin({ children }: { children: React.ReactNode }) {
  const [statut, setStatut] = useState<
    "chargement" | "verifie" | "demander_code" | "configurer_qr"
  >("chargement");
  const [factorId, setFactorId] = useState("");
  const [qrCodeSvg, setQrCodeSvg] = useState("");
  const [secretManuel, setSecretManuel] = useState("");
  const [code6, setCode6] = useState("");
  const [erreur, setErreur] = useState("");
  const [verificationEnCours, setVerificationEnCours] = useState(false);

  useEffect(() => {
    verifierMfaAdmin();
  }, []);

  async function verifierMfaAdmin() {
    setStatut("chargement");
    setErreur("");

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setStatut("verifie");
      return;
    }

    const { data: aalData } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

    if (aalData?.currentLevel === "aal2") {
      setStatut("verifie");
      return;
    }

    const { data: factorsData } = await supabase.auth.mfa.listFactors();
    const totpVerifie = factorsData?.totp?.find((f) => f.status === "verified");

    if (totpVerifie) {
      setFactorId(totpVerifie.id);
      setStatut("demander_code");
      return;
    }

    // Aucun facteur vérifié : nettoyer d'éventuels facteurs non vérifiés puis générer un nouveau QR Code
    const nonVerifies = factorsData?.all?.filter((f) => f.status !== "verified") || [];
    for (const f of nonVerifies) {
      await supabase.auth.mfa.unenroll({ factorId: f.id });
    }

    const { data: enrollData, error: enrollErr } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: `DJASSA Admin (${Date.now()})`,
    });

    if (enrollErr || !enrollData) {
      setErreur(
        enrollErr?.message ||
          "Activez TOTP (MFA) dans Supabase → Authentication → Multi-Factor Authentication."
      );
      setStatut("configurer_qr");
      return;
    }

    setFactorId(enrollData.id);
    setQrCodeSvg(enrollData.totp.qr_code);
    setSecretManuel(enrollData.totp.secret);
    setStatut("configurer_qr");
  }

  async function validerCodeGoogleAuthenticator(e: React.FormEvent) {
    e.preventDefault();
    const codeNettoye = code6.replace(/\D/g, "");
    if (codeNettoye.length !== 6 || !factorId) {
      setErreur("Saisissez les 6 chiffres affichés dans Google Authenticator.");
      return;
    }

    setVerificationEnCours(true);
    setErreur("");

    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: codeNettoye,
    });

    setVerificationEnCours(false);

    if (error) {
      setErreur("Code invalide ou expiré. Vérifiez le code actuel dans Google Authenticator.");
      return;
    }

    setCode6("");
    setStatut("verifie");
  }

  if (statut === "chargement") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-8 h-8 border-4 border-[#047857] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-semibold text-[#F8FAFC]">
          Vérification sécurité Admin (2FA)…
        </p>
      </div>
    );
  }

  if (statut === "verifie") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-[#111827] border border-[#1F2937] rounded-2xl p-6 text-[#F8FAFC] space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#047857]/20 border border-[#059669]/40 text-[#34D399] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 stroke-[1.75]" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
              {statut === "configurer_qr"
                ? "Configurer Google Authenticator"
                : "Vérification Admin (2FA)"}
            </h1>
            <p className="text-xs text-[#94A3B8]">
              Protection obligatoire de l&apos;espace Administration DJASSA
            </p>
          </div>
        </div>

        {statut === "configurer_qr" && qrCodeSvg && (
          <div className="space-y-3 bg-[#0F172A] border border-[#1F2937] rounded-xl p-4 text-center">
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              1. Ouvrez l&apos;application <strong className="text-[#F8FAFC]">Google Authenticator</strong> sur votre téléphone et scannez ce QR Code :
            </p>
            <div className="inline-block bg-white p-2.5 rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrCodeSvg}
                alt="QR Code Google Authenticator DJASSA Admin"
                className="w-44 h-44"
              />
            </div>
            {secretManuel && (
              <div className="text-[11px] text-[#94A3B8] pt-1">
                <span>Clé manuelle : </span>
                <code className="bg-[#111827] text-[#34D399] px-2 py-0.5 rounded-md font-mono select-all">
                  {secretManuel}
                </code>
              </div>
            )}
          </div>
        )}

        <form onSubmit={validerCodeGoogleAuthenticator} className="space-y-4">
          <div>
            <label
              htmlFor="djassa-admin-totp"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] mb-1.5"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Code à 6 chiffres Google Authenticator</span>
            </label>
            <input
              id="djassa-admin-totp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code6}
              onChange={(e) => setCode6(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="w-full h-12 px-4 rounded-xl bg-[#0F172A] border border-[#1F2937] focus:border-[#059669] focus:outline-none text-center text-xl font-black tracking-[0.4em] text-[#F8FAFC]"
            />
          </div>

          {erreur && (
            <p className="text-xs text-rose-300 bg-rose-950/70 border border-rose-500/40 rounded-xl px-3 py-2">
              {erreur}
            </p>
          )}

          <button
            type="submit"
            disabled={verificationEnCours || code6.length !== 6}
            className="w-full h-11 bg-[#047857] hover:bg-[#059669] disabled:opacity-50 text-[#F8FAFC] font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>
              {verificationEnCours
                ? "Vérification en cours…"
                : "Déverrouiller l'administration"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}