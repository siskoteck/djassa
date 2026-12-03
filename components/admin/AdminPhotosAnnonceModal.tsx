"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { compresserImageDjassa } from "@/lib/validation";

interface Props {
  annonceId: string;
  titre: string;
  photosInitiales: string[];
  onClose: () => void;
  onSaved: (nouvellesPhotos: string[]) => void;
}

export function AdminPhotosAnnonceModal({
  annonceId,
  titre,
  photosInitiales,
  onClose,
  onSaved,
}: Props) {
  const [photos, setPhotos] = useState<string[]>(photosInitiales);
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [apercus, setApercus] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const totalPhotos = photos.length + fichiers.length;
  const photoCouverture = photos[0] || apercus[0] || null;

  async function enregistrer() {
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id || "admin";
    const urlsAjoutees: string[] = [];

    for (const fichier of fichiers) {
      const compresse = await compresserImageDjassa(fichier);
      const chemin = `${uid}/${annonceId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("annonces-photos")
        .upload(chemin, compresse, { contentType: "image/jpeg", upsert: true });

      if (upErr) {
        alert("Erreur upload photo : " + upErr.message);
        setSaving(false);
        return;
      }

      const { data: pub } = supabase.storage.from("annonces-photos").getPublicUrl(chemin);
      if (pub?.publicUrl) urlsAjoutees.push(pub.publicUrl);
    }

    const photosFinales = [...photos, ...urlsAjoutees].slice(0, 5);
    const { error } = await supabase
      .from("annonces")
      .update({ photos: photosFinales })
      .eq("id", annonceId);

    setSaving(false);

    if (error) {
      alert("Erreur mise à jour photos : " + error.message);
      return;
    }

    onSaved(photosFinales);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in fade-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Poignée mobile */}
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        {/* En-tête épuré */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-gray-100">
          <div className="min-w-0 pr-3">
            <h3 className="text-sm font-black text-gray-900 truncate">{titre}</h3>
            <p className="text-[11px] text-gray-500">
              {totalPhotos} photo{totalPhotos > 1 ? "s" : ""} sur 5 • Appuyez sur une photo pour la mettre en une
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold flex items-center justify-center shrink-0"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        {/* Aperçu principal + Vignettes aérées */}
        <div className="p-5 space-y-4">
          {photoCouverture ? (
            <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoCouverture}
                alt="Couverture"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                ★ Photo principale
              </span>
            </div>
          ) : (
            <div className="w-full aspect-[16/10] rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center text-center p-4">
              <span className="text-2xl mb-1">📷</span>
              <p className="text-xs font-bold text-gray-600">Aucune photo sur cette annonce</p>
              <p className="text-[11px] text-gray-400">Ajoutez jusqu&apos;à 5 photos nettes</p>
            </div>
          )}

          {/* Rangée horizontale fluide de vignettes */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {photos.map((url, idx) => (
              <div
                key={url + idx}
                onClick={() => {
                  if (idx === 0) return;
                  const copie = [...photos];
                  const [choisie] = copie.splice(idx, 1);
                  copie.unshift(choisie);
                  setPhotos(copie);
                }}
                className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 cursor-pointer transition ${
                  idx === 0
                    ? "ring-2 ring-emerald-600 ring-offset-1"
                    : "border border-gray-200 opacity-85 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhotos((prev) => prev.filter((_, i) => i !== idx));
                  }}
                  className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/75 text-white text-[9px] font-bold flex items-center justify-center"
                  aria-label="Supprimer"
                >
                  ✕
                </button>
              </div>
            ))}

            {apercus.map((blobUrl, idx) => (
              <div
                key={blobUrl}
                className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 border-emerald-500"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={blobUrl} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setFichiers((prev) => prev.filter((_, i) => i !== idx));
                    setApercus((prev) => prev.filter((_, i) => i !== idx));
                  }}
                  className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/75 text-white text-[9px] font-bold flex items-center justify-center"
                  aria-label="Retirer"
                >
                  ✕
                </button>
              </div>
            ))}

            {totalPhotos < 5 && (
              <label className="w-16 h-16 rounded-xl border-2 border-dashed border-emerald-400 bg-emerald-50/60 hover:bg-emerald-50 text-emerald-700 flex flex-col items-center justify-center shrink-0 cursor-pointer transition">
                <span className="text-lg leading-none font-bold">+</span>
                <span className="text-[9px] font-bold mt-0.5">Ajouter</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    const dispo = Math.max(0, 5 - totalPhotos);
                    const retenus = files.slice(0, dispo);
                    setFichiers((prev) => [...prev, ...retenus]);
                    setApercus((prev) => [...prev, ...retenus.map((f) => URL.createObjectURL(f))]);
                  }}
                />
              </label>
            )}
          </div>
        </div>

        {/* Barre d'action ergonomique en bas */}
        <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-100 transition"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={enregistrer}
            className="flex-2 py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs transition disabled:opacity-50"
          >
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}