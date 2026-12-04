"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { COMMUNES_ABIDJAN, ETATS_ARTICLE } from "@/lib/constantes";
import { compresserImageDjassa } from "@/lib/validation";

interface MonAnnonceItem {
  id: string;
  created_at: string;
  titre: string;
  description: string | null;
  prix: number;
  etat: string;
  commune: string;
  quartier: string | null;
  statut: string;
  booste: boolean;
  vues?: number;
  photos: string[];
}

export default function MesAnnoncesPage() {
  const router = useRouter();
  const [annonces, setAnnonces] = useState<MonAnnonceItem[]>([]);
  const [filtreStatut, setFiltreStatut] = useState<
    "toutes" | "active" | "vendue"
  >("toutes");
  const [loading, setLoading] = useState(true);

  const [annonceEnEdition, setAnnonceEnEdition] = useState<string | null>(null);
  const [editTitre, setEditTitre] = useState("");
  const [editPrix, setEditPrix] = useState("");
  const [editEtat, setEditEtat] = useState("");
  const [editCommune, setEditCommune] = useState("");
  const [editQuartier, setEditQuartier] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPhotos, setEditPhotos] = useState<string[]>([]);
  const [nouveauxFichiersPhotos, setNouveauxFichiersPhotos] = useState<File[]>([]);
  const [nouveauxApercusPhotos, setNouveauxApercusPhotos] = useState<string[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    async function chargerMesAnnonces() {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (!user) {
        router.replace("/connexion");
        return;
      }

      const { data: liste } = await supabase
        .from("annonces")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (liste) {
        setAnnonces(liste as MonAnnonceItem[]);
      }
      setLoading(false);
    }

    chargerMesAnnonces();
  }, [router]);

  function ouvrirEdition(ann: MonAnnonceItem) {
    setAnnonceEnEdition(ann.id);
    setEditTitre(ann.titre);
    setEditPrix(String(ann.prix || 0));
    setEditEtat(ann.etat || "Occasion - Bon état");
    setEditCommune(ann.commune || "Treichville");
    setEditQuartier(ann.quartier || "");
    setEditDescription(ann.description || "");
    setEditPhotos(Array.isArray(ann.photos) ? ann.photos : []);
    setNouveauxFichiersPhotos([]);
    setNouveauxApercusPhotos([]);
  }

  async function enregistrerModification(e: React.FormEvent, id: string) {
    e.preventDefault();
    if (!editTitre.trim()) return;

    setSavingEdit(true);
    const prixNumerique = parseInt(editPrix.replace(/\D/g, ""), 10) || 0;

    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user?.id || "vendeur";
    const urlsAjoutees: string[] = [];

    for (const fichier of nouveauxFichiersPhotos) {
      const compresse = await compresserImageDjassa(fichier);
      const chemin = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("annonces-photos")
        .upload(chemin, compresse, { contentType: "image/jpeg", upsert: true });

      if (upErr) {
        alert("Erreur envoi photo : " + upErr.message);
        setSavingEdit(false);
        return;
      }

      const { data: pub } = supabase.storage
        .from("annonces-photos")
        .getPublicUrl(chemin);
      if (pub?.publicUrl) urlsAjoutees.push(pub.publicUrl);
    }

    const photosFinales = [...editPhotos, ...urlsAjoutees].slice(0, 5);

    const miseAJour = {
      titre: editTitre.trim(),
      prix: prixNumerique,
      etat: editEtat,
      commune: editCommune,
      quartier: editQuartier.trim() || null,
      description: editDescription.trim() || null,
      photos: photosFinales,
    };

    const { error } = await supabase
      .from("annonces")
      .update(miseAJour)
      .eq("id", id);

    if (!error) {
      setAnnonces((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...miseAJour } : a))
      );
      setNouveauxFichiersPhotos([]);
      setNouveauxApercusPhotos([]);
      setAnnonceEnEdition(null);
      router.refresh();
    } else {
      alert("Erreur lors de la modification : " + error.message);
    }
    setSavingEdit(false);
  }

  async function toggleStatut(id: string, statutActuel: string) {
    const nouveauStatut = statutActuel === "active" ? "vendue" : "active";
    const { error } = await supabase
      .from("annonces")
      .update({ statut: nouveauStatut })
      .eq("id", id);

    if (!error) {
      setAnnonces((prev) =>
        prev.map((a) => (a.id === id ? { ...a, statut: nouveauStatut } : a))
      );
    }
  }

  async function supprimerAnnonce(id: string, titre: string) {
    if (!confirm(`Supprimer définitivement l'annonce "${titre}" ?`)) return;
    const { error } = await supabase.from("annonces").delete().eq("id", id);
    if (!error) {
      setAnnonces((prev) => prev.filter((a) => a.id !== id));
    }
  }
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-gray-500">
        Chargement de vos annonces...
      </div>
    );
  }

  const annoncesFiltrees = annonces.filter((a) => {
    if (filtreStatut === "toutes") return true;
    return a.statut === filtreStatut;
  });

  const nbActives = annonces.filter((a) => a.statut === "active").length;
  const nbVendues = annonces.filter((a) => a.statut === "vendue").length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            📦 Mes annonces ({annonces.length})
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Modifiez vos prix, suivez vos vues ou marquez vos articles comme vendus.
          </p>
        </div>

        <Link
          href="/publier"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition shadow-sm"
        >
          + Publier un nouvel article
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setFiltreStatut("toutes")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            filtreStatut === "toutes"
              ? "bg-emerald-600 text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          Toutes ({annonces.length})
        </button>
        <button
          type="button"
          onClick={() => setFiltreStatut("active")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            filtreStatut === "active"
              ? "bg-emerald-600 text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          🟢 En ligne ({nbActives})
        </button>
        <button
          type="button"
          onClick={() => setFiltreStatut("vendue")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            filtreStatut === "vendue"
              ? "bg-emerald-600 text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          ✅ Vendues ({nbVendues})
        </button>
      </div>

      {annoncesFiltrees.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center">
          <p className="text-base font-bold text-gray-900 mb-2">
            Aucune annonce dans cette catégorie
          </p>
          <p className="text-xs sm:text-sm text-gray-600 mb-6">
            Publiez gratuitement vos articles pour toucher des acheteurs à
            Abidjan.
          </p>
          <Link
            href="/publier"
            className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition"
          >
            + Vendre un article maintenant
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {annoncesFiltrees.map((ann) => {
            const estEnCoursEdition = annonceEnEdition === ann.id;

            return (
              <div
                key={ann.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm"
              >
                {estEnCoursEdition ? (
                  <form
                    onSubmit={(e) => enregistrerModification(e, ann.id)}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                      <h2 className="text-sm font-extrabold text-emerald-700">
                        ✏️ Modifier l&apos;annonce
                      </h2>
                      
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="field-page-1" className="block text-xs font-bold text-gray-700 mb-1">
                          Titre *
                        </label>
                        <input id="field-page-1"
                          type="text"
                          required
                          value={editTitre}
                          onChange={(e) => setEditTitre(e.target.value)}
                          className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="field-page-2" className="block text-xs font-bold text-gray-700 mb-1">
                          Prix (FCFA)
                        </label>
                        <input id="field-page-2"
                          type="number"
                          min={0}
                          value={editPrix}
                          onChange={(e) => setEditPrix(e.target.value)}
                          className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="field-page-3" className="block text-xs font-bold text-gray-700 mb-1">
                          État
                        </label>
                        <select id="field-page-3"
                          value={editEtat}
                          onChange={(e) => setEditEtat(e.target.value)}
                          className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          {ETATS_ARTICLE.map((item: string) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="field-page-4" className="block text-xs font-bold text-gray-700 mb-1">
                          Commune
                        </label>
                        <select id="field-page-4"
                          value={editCommune}
                          onChange={(e) => setEditCommune(e.target.value)}
                          className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          {COMMUNES_ABIDJAN.map((c: string) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="field-page-5" className="block text-xs font-bold text-gray-700 mb-1">
                          Quartier
                        </label>
                        <input id="field-page-5"
                          type="text"
                          value={editQuartier}
                          onChange={(e) => setEditQuartier(e.target.value)}
                          placeholder="Ex: Zone 3"
                          className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="field-page-6" className="block text-xs font-bold text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea id="field-page-6"
                        rows={3}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      
                    <div className="w-full space-y-3 pt-1">
                      <div className="w-full rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-gray-800">
                            🖼️ Photos ({editPhotos.length + nouveauxFichiersPhotos.length}/5)
                          </span>
                          <span className="text-xs text-gray-500">
                            Cliquez sur une photo pour la mettre en 1re
                          </span>
                        </div>

                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 w-full">
                          {editPhotos.map((url, idx) => (
                            <div
                              key={url + idx}
                              onClick={() => {
                                if (idx === 0) return;
                                const copie = [...editPhotos];
                                const [choisie] = copie.splice(idx, 1);
                                copie.unshift(choisie);
                                setEditPhotos(copie);
                              }}
                              className={`relative aspect-square w-full rounded-xl overflow-hidden cursor-pointer bg-white ${
                                idx === 0 ? "ring-2 ring-emerald-600" : "border border-gray-200"
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={url} alt="" className="w-full h-full object-cover" />
                              {idx === 0 && (
                                <span className="absolute bottom-1 left-1 bg-emerald-600/95 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                  1re
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditPhotos((prev) => prev.filter((_, i) => i !== idx));
                                }}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-xs flex items-center justify-center"
                                aria-label="Supprimer"
                              >
                                ✕
                              </button>
                            </div>
                          ))}

                          {nouveauxApercusPhotos.map((blobUrl, idx) => (
                            <div
                              key={blobUrl}
                              className="relative aspect-square w-full rounded-xl overflow-hidden border-2 border-emerald-500 bg-white"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={blobUrl} alt="" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => {
                                  setNouveauxFichiersPhotos((prev) => prev.filter((_, i) => i !== idx));
                                  setNouveauxApercusPhotos((prev) => prev.filter((_, i) => i !== idx));
                                }}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-xs flex items-center justify-center"
                                aria-label="Retirer"
                              >
                                ✕
                              </button>
                            </div>
                          ))}

                          {editPhotos.length + nouveauxFichiersPhotos.length < 5 && (
                            <label htmlFor="field-page-7" className="aspect-square w-full rounded-xl border-2 border-dashed border-emerald-400 bg-white text-emerald-700 flex flex-col items-center justify-center cursor-pointer hover:bg-emerald-50 transition">
                              <span className="text-xl leading-none font-bold">+</span>
                              <span className="text-xs font-bold mt-1">Ajouter</span>
                              <input id="field-page-7"
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => {
                                  const files = Array.from(e.target.files || []);
                                  const dispo = Math.max(0, 5 - editPhotos.length - nouveauxFichiersPhotos.length);
                                  const retenus = files.slice(0, dispo);
                                  setNouveauxFichiersPhotos((prev) => [...prev, ...retenus]);
                                  setNouveauxApercusPhotos((prev) => [
                                    ...prev,
                                    ...retenus.map((f) => URL.createObjectURL(f)),
                                  ]);
                                }}
                              />
                            </label>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 w-full">
                        <button
                          type="button"
                          onClick={() => setAnnonceEnEdition(null)}
                          className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-700 text-xs font-bold hover:bg-gray-50 text-center"
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold disabled:opacity-50 text-center"
                        >
                          {savingEdit ? "Enregistrement..." : "Enregistrer"}
                        </button>
                      </div>
                    </div>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="flex gap-3.5 min-w-0">
                      {Array.isArray(ann.photos) && ann.photos.length > 0 ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={String(ann.photos[0])}
                          alt={ann.titre}
                          className="w-24 h-24 rounded-xl object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center text-xs text-gray-400 shrink-0">
                          Aucune photo
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                              ann.statut === "active"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {ann.statut === "active"
                              ? "🟢 En ligne"
                              : "✅ Vendu"}
                          </span>
                          {ann.booste && (
                            <span className="bg-amber-100 text-amber-800 text-xs font-extrabold px-2 py-0.5 rounded-full">
                              ⭐ À la une
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/annonces/${ann.id}`}
                          className="font-bold text-gray-900 text-sm hover:text-emerald-700 line-clamp-1 block"
                        >
                          {ann.titre}
                        </Link>

                        <p className="text-emerald-700 font-black text-sm mt-0.5">
                          {ann.prix > 0
                            ? ann.prix.toLocaleString("fr-FR") + " FCFA"
                            : "Prix à débattre"}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          📍 {ann.commune}
                          {ann.quartier ? ` (${ann.quartier})` : ""} •{" "}
                          <span className="font-bold text-emerald-700">
                            👁️ {ann.vues || 0} vue{(ann.vues || 0) > 1 ? "s" : ""}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-col justify-end gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
                      <button
                        type="button"
                        onClick={() => ouvrirEdition(ann)}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition text-center"
                      >
                        ✏️ Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => supprimerAnnonce(ann.id, ann.titre)}
                        className="text-xs font-bold text-red-600 px-3 py-1.5 rounded-xl hover:bg-red-50 transition text-center"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
