"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";

const BASE_URL = "https://" + "djassa-xi" + ".vercel.app";

export default function QrInscriptionDjassaPage() {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const urlInscription = `${BASE_URL}/auth/register`;

  useEffect(() => {
    QRCode.toDataURL(urlInscription, {
      width: 600,
      margin: 2,
      color: { dark: "#111827", light: "#ffffff" },
      errorCorrectionLevel: "H",
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [urlInscription]);

  function telechargerAffichePng() {
    if (!qrDataUrl) return;
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#059669";
    ctx.fillRect(0, 0, canvas.width, 190);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 56px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DJASSA ABIDJAN", 450, 92);

    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.fillText("Vendez & achetez gratuitement près de chez vous", 450, 146);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 175, 245, 550, 550);

      ctx.fillStyle = "#111827";
      ctx.font = "800 34px system-ui, -apple-system, sans-serif";
      ctx.fillText("Scannez avec l'appareil photo", 450, 865);

      ctx.fillStyle = "#4b5563";
      ctx.font = "600 25px system-ui, -apple-system, sans-serif";
      ctx.fillText("Créez votre boutique en 30 secondes sur WhatsApp", 450, 915);

      ctx.fillStyle = "#9ca3af";
      ctx.font = "500 21px monospace";
      ctx.fillText(urlInscription, 450, 1020);

      const lien = document.createElement("a");
      lien.download = "qr-inscription-djassa-abidjan.png";
      lien.href = canvas.toDataURL("image/png");
      lien.click();
    };
    img.src = qrDataUrl;
  }

  const texteWa = `Scannez ce code ou cliquez ici pour créer votre compte vendeur gratuit sur DJASSA Abidjan : ${urlInscription}`;
  const lienWa = `https://` + `wa.me/?text=${encodeURIComponent(texteWa)}`;

  return (
    <div className="max-w-xl mx-auto px-4 py-10 space-y-6">
      <Link
        href="/auth/register"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-emerald-700"
      >
        <span>← Retour à l&apos;inscription</span>
      </Link>

      <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm text-center space-y-6">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-extrabold px-3 py-1 rounded-full">
            📱 ACCÈS RAPIDE BOUTIQUES &amp; VENDEURS
          </span>
          <h1 className="text-2xl font-black text-gray-900">
            QR Code d&apos;inscription <span className="text-emerald-600">DJASSA</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">
            Faites scanner ce code dans les marchés et boutiques d&apos;Abidjan pour ouvrir directement l&apos;inscription.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center bg-emerald-50/40 border-2 border-dashed border-emerald-200 rounded-2xl p-6 space-y-3">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt="QR Code inscription DJASSA Abidjan"
              className="w-60 h-60 sm:w-64 sm:h-64 rounded-xl bg-white p-2 shadow-xs"
            />
          ) : (
            <div className="w-60 h-60 flex items-center justify-center text-xs text-gray-400">
              Génération du QR Code...
            </div>
          )}
          <p className="text-[11px] font-mono text-gray-500 break-all">{urlInscription}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={telechargerAffichePng}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-3 px-4 rounded-xl transition"
          >
            ⬇️ Télécharger PNG
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-xs py-3 px-4 rounded-xl transition"
          >
            🖨️ Imprimer
          </button>

          <a
            href={lienWa}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-3 px-4 rounded-xl transition"
          >
            📲 WhatsApp
          </a>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}