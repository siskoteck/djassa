"use client";

function validerQualiteTitreDjassa(titreBrut: string): string | null {
  const t = titreBrut.trim();
  if (t.length < 8) {
    return "Titre trop court (minimum 8 caractères). Précisez la marque, le modèle ou l'article (ex : iPhone 13 128 Go noir).";
  }
  const motsGeneriques = ["vente", "article", "produit", "annonce", "promo", "affaires", "urgence", "bonjour"];
  if (motsGeneriques.includes(t.toLowerCase())) {
    return "Titre trop vague. Indiquez le nom précis de votre article pour attirer plus d'acheteurs.";
  }
  if (/(?:\+?225[\s.-]?)?(?:01|05|07)[\s.-]?(?:\d[\s.-]?){8}/.test(t)) {
    return "Ne mettez pas votre numéro de téléphone dans le titre : le bouton WhatsApp le transmet automatiquement aux acheteurs.";
  }
  return null;
}

import Image from "next/image";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  validerNumeroTelephoneCIDjassa,
  compresserImageDjassa,
} from "@/lib/validation";
import { COMMUNES_ABIDJAN, ETATS_ARTICLE } from "@/lib/constantes";
import type { Categorie } from "@/lib/types";

const TOTAL_ETAPES = 5;

export default function PublierAnnonceDjassaPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [etape, setEtape] = useState(1);

  const [titre, setTitre] = useState("");
  const [categorieId, setCategorieId] = useState<string>("");
  const [prix, setPrix] = useState("");
  const [etat, setEtat] = useState("Occasion - Bon état");
  const [commune, setCommune] = useState("Treichville");
  const [quartier, setQuartier] = useState("");
  const [telephone, setTelephone] = useState("");
  const [piegeBot, setPiegeBot] = useState("");
  const [description, setDescription] = useState("");

  const [fichiersPhotos, setFichiersPhotos] = useState<File[]>([]);
  const [apercusPhotos, setApercusPhotos] = useState<string[]>([]);
  const [videoFichier, setVideoFichier] = useState<File | null>(null);
  const [videoApercu, setVideoApercu] = useState("");

  const [publicationEnCours, setPublicationEnCours] = useState(false);
  const [etapeUpload, setEtapeUpload] = useState("");
  const [progressionUpload, setProgressionUpload] = useState(0);
  const [erreur, setErreur] = useState("");
  const [annonceIdCreee, setAnnonceIdCreee] = useState<string | null>(null);
  const [lienCopie, setLienCopie] = useState(false);

  useEffect(() => {
    async function initPublication() {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (!user) {
        router.replace("/connexion");
        return;
      }

      setUserId(user.id);

      const [resCat, resProfil] = await Promise.all([
        supabase.from("categories").select("id, nom, icone").order("id"),
        supabase
          .from("utilisateurs")
          .select("telephone, commune")
          .eq("id", user.id)
          .maybeSingle(),
      ]);

      if (resCat.data && resCat.data.length > 0) {
        setCategories(resCat.data as Categorie[]);
        setCategorieId(String(resCat.data[0].id));
      }

      if (resProfil.data) {
        if (resProfil.data.telephone) setTelephone(resProfil.data.telephone);
        if (resProfil.data.commune) setCommune(resProfil.data.commune);
      } else if (user.user_metadata?.telephone) {
        setTelephone(user.user_metadata.telephone);
      }
    }

    initPublication();
  }, [router]);

  useEffect(() => {
    return () => {
      apercusPhotos.forEach((url) => URL.revokeObjectURL(url));
      if (videoApercu) URL.revokeObjectURL(videoApercu);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categorieNom = useMemo(() => {
    const cat = categories.find((c) => String(c.id) === String(categorieId));
    return cat ? `${cat.icone ? cat.icone + " " : ""}${cat.nom}` : "";
  }, [categories, categorieId]);

  const prixAffiche = useMemo(() => {
    const n = parseInt(prix.replace(/\D/g, ""), 10);
    if (!n) return "Prix à débattre";
    return `${n.toLocaleString("fr-FR")} FCFA`;
  }, [prix]);

  function handleSelectionPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const selectionnes = Array.from(e.target.files || []);
    if (selectionnes.length === 0) return;

    const restants = 8 - fichiersPhotos.length;
    if (restants <= 0) {
      setErreur("Vous avez déjà atteint le maximum de 8 photos.");
      return;
    }

    const ajouts = selectionnes.slice(0, restants);
    setFichiersPhotos((prev) => [...prev, ...ajouts]);
    setApercusPhotos((prev) => [
      ...prev,
      ...ajouts.map((f) => URL.createObjectURL(f)),
    ]);
    setErreur("");
    e.target.value = "";
  }

  function retirerPhoto(index: number) {
    URL.revokeObjectURL(apercusPhotos[index]);
    setFichiersPhotos((prev) => prev.filter((_, i) => i !== index));
    setApercusPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSelectionVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    if (!fichier) return;

    if (fichier.size > 30 * 1024 * 1024) {
      setErreur("La vidéo est trop lourde (30 Mo maximum).");
      return;
    }

    if (videoApercu) URL.revokeObjectURL(videoApercu);
    setVideoFichier(fichier);
    setVideoApercu(URL.createObjectURL(fichier));
    setErreur("");
    e.target.value = "";
  }

  function retirerVideo() {
    if (videoApercu) URL.revokeObjectURL(videoApercu);
    setVideoFichier(null);
    setVideoApercu("");
  }

  function validerEtapeCourante(): boolean {
    setErreur("");

    if (etape === 1) {
      if (fichiersPhotos.length === 0) {
        setErreur("Ajoutez au moins 1 photo pour continuer.");
        return false;
      }
      return true;
    }

    if (etape === 2) {
      if (!titre.trim()) {
        setErreur("Indiquez un titre clair pour votre annonce.");
        return false;
      }
      return true;
    }

    if (etape === 3) {
      if (!categorieId) {
        setErreur("Choisissez une catégorie.");
        return false;
      }
      return true;
    }

    if (etape === 4) {
      if (!commune) {
        setErreur("Choisissez une commune.");
        return false;
      }
      if (!telephone.trim()) {
        setErreur("Le numéro WhatsApp est obligatoire.");
        return false;
      }
      const checkTel = validerNumeroTelephoneCIDjassa(telephone);
      if (!checkTel.valide) {
        setErreur(checkTel.message || "Numéro WhatsApp invalide.");
        return false;
      }
      return true;
    }

    return true;
  }

  function allerSuivant() {
    if (etape === 2) {
      const errTitre = validerQualiteTitreDjassa(titre);
      if (errTitre) {
        setErreur(errTitre);
        return;
      }
    }
    if (!validerEtapeCourante()) return;
    setEtape((e) => Math.min(TOTAL_ETAPES, e + 1));
  }

  function allerPrecedent() {
    setErreur("");
    setEtape((e) => Math.max(1, e - 1));
  }

  function slugSeoDjassa(texte: string): string {
    return texte
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 36);
  }

  async function handlePublier() {
    const errTitreFinal = validerQualiteTitreDjassa(titre);
    if (errTitreFinal) {
      setErreur(errTitreFinal);
      return;
    }
    if (!userId) return;
    if (!validerEtapeCourante()) return;
    if (piegeBot.trim() !== "") return;

    const uneHeureAvant = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: nbRecentes } = await supabase
      .from("annonces")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", uneHeureAvant);

    if ((nbRecentes ?? 0) >= 5) {
      setErreur("Limite anti-spam : maximum 5 annonces par heure. Réessayez plus tard.");
      return;
    }

    setPublicationEnCours(true);
    setErreur("");

    try {
      const urlsPhotos: string[] = [];

      setEtapeUpload(`Envoi rapide de ${fichiersPhotos.length} photo${fichiersPhotos.length > 1 ? "s" : ""} en parallèle…`);
      setProgressionUpload(20);
      let photosTerminees = 0;

      const promessesPhotos = fichiersPhotos.map(async (fichierOriginal, i) => {
        let fichierAEnvoyer: File | Blob = fichierOriginal;
        try {
          if (typeof compresserImageDjassa === "function") {
            const compresse = await compresserImageDjassa(fichierOriginal);
            if (compresse) fichierAEnvoyer = compresse;
          }
        } catch {}

        const ext =
          (fichierAEnvoyer as File).name?.split(".").pop() ||
          fichierOriginal.name.split(".").pop() ||
          "webp";
        const slugCommune = slugSeoDjassa(commune || "abidjan") || "abidjan";
        const slugTitre = slugSeoDjassa(titre || "annonce") || "annonce";
        const chemin = `${userId}/${slugCommune}-${slugTitre}-${i + 1}-${Date.now().toString(36)}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from("annonces-photos")
          .upload(chemin, fichierAEnvoyer, {
            cacheControl: "31536000",
            upsert: true,
          });

        if (uploadErr) throw new Error("Erreur envoi photo : " + uploadErr.message);

        const { data: urlData } = supabase.storage
          .from("annonces-photos")
          .getPublicUrl(chemin);

        photosTerminees += 1;
        setProgressionUpload(Math.min(85, 20 + Math.round((photosTerminees / fichiersPhotos.length) * 65)));
        return urlData.publicUrl;
      });

      const urlsResolus = await Promise.all(promessesPhotos);
      urlsPhotos.push(...urlsResolus);

      let videoUrlFinale: string | null = null;
      if (videoFichier) {
        setEtapeUpload("Envoi de la vidéo en cours…");
        const extVid = videoFichier.name.split(".").pop() || "mp4";
        const cheminVid = `${userId}/vid_${Date.now()}.${extVid}`;

        const { error: vidErr } = await supabase.storage
          .from("annonces-photos")
          .upload(cheminVid, videoFichier, {
            cacheControl: "3600",
            upsert: true,
          });

        if (vidErr) throw new Error("Erreur envoi vidéo : " + vidErr.message);

        const { data: vidUrlData } = supabase.storage
          .from("annonces-photos")
          .getPublicUrl(cheminVid);

        videoUrlFinale = vidUrlData.publicUrl;
        setProgressionUpload(88);
      }

      setEtapeUpload("Enregistrement de l'annonce…");
      setProgressionUpload(95);
      const prixNumerique = parseInt(prix.replace(/\D/g, ""), 10) || 0;

      const { data: inseree, error: insertErr } = await supabase
        .from("annonces")
        .insert([
          {
            user_id: userId,
            categorie_id: categorieId ? Number(categorieId) : null,
            titre: titre.trim(),
            description: description.trim() || null,
            prix: prixNumerique,
            etat,
            commune,
            quartier: quartier.trim() || null,
            telephone: telephone.trim(),
            photos: urlsPhotos,
            video_url: videoUrlFinale,
            statut: "active",
          },
        ])
        .select("id")
        .single();

      if (insertErr) throw new Error(insertErr.message);

      setAnnonceIdCreee(String(inseree.id));
      setPublicationEnCours(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors de la publication.";
      setErreur(msg);
      setPublicationEnCours(false);
    }
  }

  function getLienAnnonce() {
    if (!annonceIdCreee) return "";
    if (typeof window === "undefined") {
      return `https://djassa-abidjan.online/annonces/${annonceIdCreee}`;
    }
    return `${window.location.origin}/annonces/${annonceIdCreee}`;
  }

  async function copierLien() {
    const lien = getLienAnnonce();
    try {
      await navigator.clipboard.writeText(lien);
      setLienCopie(true);
      setTimeout(() => setLienCopie(false), 2000);
    } catch {
      setErreur("Impossible de copier le lien.");
    }
  }

  function partagerWhatsApp() {
    const lien = getLienAnnonce();
    const texte = `Regarde cette annonce sur DJASSA : ${titre.trim()} — ${prixAffiche}\n${lien}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, "_blank");
  }

  if (annonceIdCreee) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10">
        <div className="bg-[#111827] rounded-2xl border border-[#1F2937] p-6 sm:p-8 text-center">
          <div className="text-4xl mb-3">✅</div>
          <h1 className="text-2xl font-black text-[#F8FAFC]">Annonce publiée</h1>
          <p className="text-sm text-[#94A3B8] mt-2">
            Votre article est maintenant visible sur DJASSA.
          </p>

          <div className="mt-6 space-y-3">
            <Link
              href={`/annonces/${annonceIdCreee}`}
              className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition"
            >
              Voir mon annonce
            </Link>

            <button
              type="button"
              onClick={partagerWhatsApp}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-2xl transition"
            >
              Partager sur WhatsApp
            </button>

            <button
              type="button"
              onClick={copierLien}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold py-3.5 rounded-2xl transition"
            >
              {lienCopie ? "Lien copié ✓" : "Copier le lien"}
            </button>

            <button
              type="button"
              onClick={() => {
                setAnnonceIdCreee(null);
                setEtape(1);
                setTitre("");
                setPrix("");
                setDescription("");
                setQuartier("");
                setFichiersPhotos([]);
                setApercusPhotos([]);
                setVideoFichier(null);
                setVideoApercu("");
                setErreur("");
              }}
              className="w-full text-emerald-700 font-bold py-3 rounded-2xl hover:underline"
            >
              Publier une autre annonce
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-10">
      <div className="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-8 shadow-sm">
        <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">
          PUBLICATION 100 % GRATUITE • ABIDJAN
        </span>

        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-3">
          Vendre un article sur <span className="text-emerald-600">DJASSA</span>
        </h1>
        <p className="text-sm text-gray-600 mt-1 mb-5">
          Photos nettes = vente plus rapide. Moins de 2 minutes.
        </p>

        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold text-gray-500 mb-2">
            <span>Étape {etape}/{TOTAL_ETAPES}</span>
            <span>{Math.round((etape / TOTAL_ETAPES) * 100)}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${(etape / TOTAL_ETAPES) * 100}%` }}
            />
          </div>
        </div>

        <input
          type="text"
          value={piegeBot}
          onChange={(e) => setPiegeBot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        {etape === 1 && (
          <div className="space-y-5">
            <div className="bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <label htmlFor="field-page-1" className="text-sm font-extrabold text-gray-900">
                  📸 Photos de l&apos;article ({fichiersPhotos.length}/8)
                </label>
                {fichiersPhotos.length < 8 && (
                  <span className="text-xs text-emerald-700 font-semibold">Min. 1 photo</span>
                )}
              </div>

              {fichiersPhotos.length < 8 && (
                <input id="field-page-1"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSelectionPhotos}
                  className="block w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
                />
              )}

              {apercusPhotos.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 mt-4">
                  {apercusPhotos.map((src, idx) => (
                    <div key={src} className="relative aspect-square rounded-xl overflow-hidden relative border border-gray-200 bg-white">
                      <Image src={src} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 bg-emerald-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                          Principale
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => retirerPhoto(idx)}
                        className="absolute top-1 right-1 bg-red-600 text-white w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shadow"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs leading-relaxed text-amber-100 bg-amber-950/90 border border-amber-500/40 rounded-xl px-3.5 py-2.5"><strong className="text-amber-300">Conseil photo :</strong> ajoutez des photos réelles ou des captures d&apos;écran nettes et bien cadrées de votre article (format carré ou 4:3 recommandé) pour vendre plus vite.</p>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <label htmlFor="field-page-2" className="text-sm font-extrabold text-gray-900">
                  🎥 Vidéo (optionnel — 30 Mo max)
                </label>
                {videoFichier && (
                  <button type="button" onClick={retirerVideo} className="text-xs font-bold text-red-600 hover:underline">
                    Supprimer
                  </button>
                )}
              </div>

              {!videoApercu ? (
                <input id="field-page-2"
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm"
                  onChange={handleSelectionVideo}
                  className="block w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
                />
              ) : (
                <video src={videoApercu} controls className="w-full max-h-64 rounded-xl bg-black mt-2" />
              )}
            </div>
          </div>
        )}

        {etape === 2 && (
          <div className="space-y-5">
            <div>
              <label htmlFor="field-page-3" className="block text-sm font-bold text-gray-800 mb-1.5">Titre de l&apos;annonce *</label>
              <input id="field-page-3"
                type="text"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Ex: iPhone 13 Pro Max 256 Go très propre"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-3.5 text-base"
              />
            </div>
            <div>
              <label htmlFor="field-page-4" className="block text-sm font-bold text-gray-800 mb-1.5">Prix (FCFA)</label>
              <input id="field-page-4"
                type="text"
                inputMode="numeric"
                value={prix}
                onChange={(e) => setPrix(e.target.value)}
                placeholder="Ex: 185000 — laissez vide si prix à débattre"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-3.5 text-base"
              />
            </div>
          </div>
        )}

        {etape === 3 && (
          <div className="space-y-5">
            <div>
              <label htmlFor="field-page-5" className="block text-sm font-bold text-gray-800 mb-1.5">Catégorie *</label>
              <select id="field-page-5"
                value={categorieId}
                onChange={(e) => setCategorieId(e.target.value)}
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-3.5 py-3.5 text-base bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icone ? `${c.icone} ` : ""}
                    {c.nom}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="field-page-6" className="block text-sm font-bold text-gray-800 mb-1.5">État de l&apos;article *</label>
              <select id="field-page-6"
                value={etat}
                onChange={(e) => setEtat(e.target.value)}
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-3.5 py-3.5 text-base bg-white"
              >
                {ETATS_ARTICLE.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {etape === 4 && (
          <div className="space-y-5">
            <div>
              <label htmlFor="field-page-7" className="block text-sm font-bold text-gray-800 mb-1.5">Commune *</label>
              <select id="field-page-7"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-3.5 py-3.5 text-base bg-white"
              >
                {COMMUNES_ABIDJAN.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="field-page-8" className="block text-sm font-bold text-gray-800 mb-1.5">Quartier</label>
              <input id="field-page-8"
                type="text"
                value={quartier}
                onChange={(e) => setQuartier(e.target.value)}
                placeholder="Ex: Avenue 12, près du marché"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-3.5 text-base"
              />
            </div>
            <div>
              <label htmlFor="field-page-9" className="block text-sm font-bold text-gray-800 mb-1.5">Numéro WhatsApp *</label>
              <input id="field-page-9"
                type="tel"
                inputMode="tel"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="07 XX XX XX XX"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-3.5 text-base"
              />
              <p className="text-xs text-gray-500 mt-1.5">
                Les acheteurs vous contacteront directement sur WhatsApp.
              </p>
            </div>
          </div>
        )}

        {etape === 5 && (
          <div className="space-y-5">
            <div>
              <label htmlFor="field-page-10" className="block text-sm font-bold text-gray-800 mb-1.5">Description (optionnel)</label>
              <textarea id="field-page-10"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="2-3 lignes max : état, accessoires inclus, raison de la vente…"
                className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-4 py-3 text-base resize-none"
              />
            </div>

            <div className="rounded-2xl border border-gray-200 overflow-hidden bg-gray-50">
              <div className="text-xs font-extrabold text-gray-500 px-4 pt-3">APERÇU DE VOTRE ANNONCE</div>
              <div className="p-4 flex gap-3">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-200 shrink-0">
                  {apercusPhotos[0] ? (
                    <img src={apercusPhotos[0]} alt="Aperçu" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">Photo</div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-emerald-700 font-bold">{etat}</div>
                  <div className="font-black text-gray-900 truncate">{titre || "Titre de l'annonce"}</div>
                  <div className="text-emerald-700 font-extrabold mt-0.5">{prixAffiche}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    📍 {commune}{quartier ? ` • ${quartier}` : ""}
                  </div>
                  <div className="text-xs text-gray-600 mt-0.5">{categorieNom}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {erreur && (
          <div className="mt-5 bg-red-50 border border-red-200 text-red-700 text-sm font-semibold rounded-xl px-4 py-3">
            {erreur}
          </div>
        )}

        {publicationEnCours && (
          <div className="mt-6 p-4 rounded-2xl bg-[#111827] border border-[#059669]/50 text-[#F8FAFC] space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-2 text-[#34D399]">
                <span className="w-4 h-4 border-2 border-[#34D399] border-t-transparent rounded-full animate-spin shrink-0" />
                <span>{etapeUpload || "Téléversement en cours…"}</span>
              </span>
              <span className="text-[#94A3B8] font-bold">{progressionUpload}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#1F2937] overflow-hidden">
              <div
                style={{ width: `${Math.max(12, progressionUpload)}%` }}
                className="h-full bg-[#059669] rounded-full transition-all duration-300"
              />
            </div>
          </div>
        )}

        <div className="mt-8 flex gap-3">
          {etape > 1 && (
            <button
              type="button"
              onClick={allerPrecedent}
              disabled={publicationEnCours}
              className="flex-1 border border-gray-300 text-gray-800 font-bold py-3.5 rounded-2xl hover:bg-gray-50 transition disabled:opacity-50"
            >
              Retour
            </button>
          )}

          {etape < TOTAL_ETAPES ? (
            <button
              type="button"
              onClick={allerSuivant}
              className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition"
            >
              Continuer
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublier}
              disabled={publicationEnCours}
              className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition disabled:opacity-60"
            >
              {publicationEnCours ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Envoi en cours…</span>
                </span>
              ) : (
                "Publier mon annonce"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
