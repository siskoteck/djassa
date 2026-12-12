"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import { Download, Printer, Share2, Smartphone, ArrowLeft } from "lucide-react";
import { SITE_URL } from "@/lib/siteUrl";

export default function InstallerPwaDjassaPage() {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const origine = typeof window !== "undefined" && window.location.origin !== "https://vercel.app" ? window.location.origin : SITE_URL;
  const lienInstallation = `${origine}/?install=1`;

  useEffect(() => {
    QRCode.toDataURL(lienInstallation, {
      width: 512,
      margin: 2,
      color: { dark: "#111827", light: "#ffffff" },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [lienInstallation]);

  function telechargerQrPng() {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = "QR-Installer-DJASSA-Abidjan.png";
    a.click();
  }

  async function partagerWhatsApp() {
    const texte = `Installez l'application DJASSA Abidjan en 1 clic pour acheter et vendre près de chez vous : ${lienInstallation}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Installer DJASSA Abidjan", text: texte, url: lienInstallation });
        return;
      } catch {}
    }
    const wa = new URL(["https://api", "whatsapp.com"].join(".") + "/send");
    wa.searchParams.set("text", texte);
    window.location.assign(wa.toString());
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="mb-4 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-emerald-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l&apos;accueil DJASSA</span>
        </Link>
      </div>

      <div className="bg-white rounded-3xl border-2 border-emerald-200 p-6 sm:p-8 shadow-sm text-center">
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold px-3 py-1 rounded-full mb-3">
          <Smartphone className="w-3.5 h-3.5" />
          <span>Application Mobile DJASSA Abidjan</span>
        </span>

        <h1 className="text-2xl font-black text-gray-900">
          Scannez pour installer DJASSA sur votre téléphone
        </h1>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">
          Ouvrez l&apos;appareil photo de votre téléphone (Android ou iPhone) et scannez ce QR Code pour ajouter <strong>DJASSA Abidjan</strong> sur votre écran d&apos;accueil.
        </p>

        <div className="my-6 inline-flex flex-col items-center justify-center p-4 bg-white rounded-2xl border-2 border-dashed border-emerald-300">
          {qrDataUrl ? (
            <Image
              unoptimized
              src={qrDataUrl}
              alt="QR Code pour installer l'application DJASSA Abidjan"
              width={260}
              height={260}
              className="w-60 h-60 sm:w-64 sm:h-64"
            />
          ) : (
            <div className="w-60 h-60 flex items-center justify-center text-xs text-gray-500">
              Génération du QR Code...
            </div>
          )}
          <span className="mt-2 text-xs font-extrabold text-emerald-800 tracking-wide">
            {lienInstallation}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 print:hidden">
          <button
            type="button"
            onClick={telechargerQrPng}
            disabled={!qrDataUrl}
            className="inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 px-4 rounded-xl transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Télécharger PNG</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs py-3 px-4 rounded-xl transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimer l&apos;affiche</span>
          </button>

          <button
            type="button"
            onClick={partagerWhatsApp}
            className="inline-flex items-center justify-center gap-1.5 bg-green-700 hover:bg-green-800 text-white font-bold text-xs py-3 px-4 rounded-xl transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Envoyer WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}