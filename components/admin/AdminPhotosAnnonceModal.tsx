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
      .from("annonces-photos")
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
    <div className="bg-white rounded-xl border border-emerald-200 p-4 space-y-3 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-black text-gray-900">
          🖼️ Gérer les photos de « {titre} » ({photos.length + fichiers.length}/5)
        </p>
        {photos.length + fichiers.length < 5 && (
          <label className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg">
            + Ajouter / Remplacer des photos
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                const dispo = Math.max(0, 5 - photos.length - fichiers.length);
                const retenus = files.slice(0, dispo);
                setFichiers((prev) => [...prev, ...retenus]);
                setApercus((prev) => [...prev, ...retenus.map((f) => URL.createObjectURL(f))]);
              }}
            />
          </label>
        )}
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
        {photos.map((url, idx) => (
          <div key={url + idx} className="relative rounded-xl overflow-hidden border border-gray-300 aspect-square bg-gray-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="w-full h-full object-cover" />
            {idx === 0 ? (
              <span className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                ★ Principale
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const copie = [...photos];
                  const [choisie] = copie.splice(idx, 1);
                  copie.unshift(choisie);
                  setPhotos(copie);
                }}
                className="absolute bottom-1 left-1 bg-black/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded hover:bg-emerald-600"
              >
                ★ Principale
              </button>
            )}
            <button
              type="button"
              onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center"
            >
              ✕
            </button>
          </div>
        ))}

        {apercus.map((blobUrl, idx) => (
          <div key={blobUrl} className="relative rounded-xl overflow-hidden border-2 border-emerald-500 aspect-square bg-gray-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={blobUrl} alt="" className="w-full h-full object-cover" />
            <span className="absolute bottom-1 left-1 bg-emerald-700 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded">
              Nouvelle
            </span>
            <button
              type="button"
              onClick={() => {
                setFichiers((prev) => prev.filter((_, i) => i !== idx));
                setApercus((prev) => prev.filter((_, i) => i !== idx));
              }}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          disabled={saving}
          onClick={enregistrer}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {saving ? "Enregistrement..." : "Enregistrer les photos"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-3 py-2 rounded-lg"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}