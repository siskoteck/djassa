"use client";
import Image from "next/image";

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
        console.warn("Erreur photo : " + upErr.message);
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
      console.warn("Erreur : " + error.message);
      return;
    }

    onSaved(photosFinales);
    onClose();
  }

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3 py-2">
      <div className="flex items-center gap-1.5 overflow-x-auto">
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
            className={`relative w-11 h-11 rounded-lg overflow-hidden shrink-0 cursor-pointer ${
              idx === 0 ? "ring-2 ring-emerald-600" : "border border-gray-300"
            }`}
            title="Toucher pour mettre en photo principale"
          >
                        <Image src={url} alt="" className="w-full h-full object-cover" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPhotos((prev) => prev.filter((_, i) => i !== idx));
              }}
              className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-600 text-white text-[8px] flex items-center justify-center rounded-bl"
            >
              ✕
            </button>
          </div>
        ))}

        {apercus.map((blobUrl, idx) => (
          <div
            key={blobUrl}
            className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-emerald-600"
          >
                        <img src={blobUrl} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => {
                setFichiers((prev) => prev.filter((_, i) => i !== idx));
                setApercus((prev) => prev.filter((_, i) => i !== idx));
              }}
              className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-600 text-white text-[8px] flex items-center justify-center rounded-bl"
            >
              ✕
            </button>
          </div>
        ))}

        {totalPhotos < 5 && (
          <label htmlFor="field-adminphotosannoncemodal-1" className="w-11 h-11 rounded-lg border border-dashed border-emerald-500 bg-white text-emerald-700 flex items-center justify-center shrink-0 cursor-pointer text-base font-bold hover:bg-emerald-50">
            +
            <input id="field-adminphotosannoncemodal-1"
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

      <div className="flex items-center gap-1.5 ml-auto">
        <button
          type="button"
          onClick={onClose}
          className="px-2.5 py-1 rounded-md bg-white border border-gray-300 text-gray-600 text-xs font-bold"
        >
          Annuler
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={enregistrer}
          className="px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-extrabold disabled:opacity-50"
        >
          {saving ? "..." : "OK"}
        </button>
      </div>
    </div>
  );
}