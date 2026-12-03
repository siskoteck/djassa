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
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[350px] bg-white rounded-2xl shadow-xl border border-gray-100 p-4 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-black text-gray-900 truncate">{titre}</h3>
            <p className="text-[10px] text-gray-500">
              Photos ({totalPhotos}/5) • Touchez pour mettre en 1re
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 hover:text-gray-800 text-[11px] flex items-center justify-center shrink-0"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1">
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
              className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 cursor-pointer ${
                idx === 0 ? "ring-2 ring-emerald-600" : "border border-gray-200"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute bottom-0.5 left-0.5 bg-emerald-600 text-white text-[8px] font-bold px-1 rounded">
                  1re
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotos((prev) => prev.filter((_, i) => i !== idx));
                }}
                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 text-white text-[8px] flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          ))}

          {apercus.map((blobUrl, idx) => (
            <div
              key={blobUrl}
              className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 border-emerald-500"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={blobUrl} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => {
                  setFichiers((prev) => prev.filter((_, i) => i !== idx));
                  setApercus((prev) => prev.filter((_, i) => i !== idx));
                }}
                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 text-white text-[8px] flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          ))}

          {totalPhotos < 5 && (
            <label className="w-14 h-14 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/60 text-emerald-700 flex flex-col items-center justify-center shrink-0 cursor-pointer hover:bg-emerald-50">
              <span className="text-base leading-none font-bold">+</span>
              <span className="text-[8px] font-bold">Photo</span>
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

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-[11px] font-bold hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={enregistrer}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold disabled:opacity-50"
          >
            {saving ? "..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}