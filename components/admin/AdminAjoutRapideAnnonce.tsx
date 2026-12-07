"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { COMMUNES_ABIDJAN, ETATS_ARTICLE } from "@/lib/constantes";
import type { Categorie } from "@/lib/types";
import { ANNONCES_SEED_ABIDJAN } from "@/lib/seeding30Abidjan";

interface ModeleProduit {
  titre: string;
  prix: number;
  description: string;
  motCleCategorie: string;
}

const MODELES_ORAIMO: ModeleProduit[] = [
  {
    titre: "PowerBank Oraimo Slice Link 10 000 mAh Original",
    prix: 8000,
    description:
      "PowerBank Oraimo Slice Link 10 000 mAh 100 % original scellé avec câbles intégrés et garantie officielle une année. Test sur place à Treichville Av. 24 Rue 23 ou livraison Abidjan.",
    motCleCategorie: "téléphone",
  },
  {
    titre: "PowerBox Oraimo 40 000 mAh Charge Rapide Original",
    prix: 19000,
    description:
      "Batterie externe Oraimo PowerBox 40 000 mAh avec affichage LED. Produit authentique neuf scellé, garantie officielle une année. Treichville Av. 24 Rue 23.",
    motCleCategorie: "téléphone",
  },
  {
    titre: "Écouteurs sans fil Oraimo FreePods Original",
    prix: 15000,
    description:
      "Écouteurs Bluetooth Oraimo FreePods avec basses profondes et longue autonomie. Neuf scellé sous garantie une année. Treichville Av. 24 Rue 23.",
    motCleCategorie: "électronique",
  },
  {
    titre: "Montre connectée Oraimo Watch Étanche Original",
    prix: 22000,
    description:
      "Smartwatch Oraimo officielle avec appels Bluetooth, notifications WhatsApp et batterie longue durée. Neuve scellée garantie une année. Treichville Av. 24 Rue 23.",
    motCleCategorie: "électronique",
  },
];
export function AdminAjoutRapideAnnonce() {
  const [ouvert, setOuvert] = useState(false);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [titre, setTitre] = useState("");
  const [categorieId, setCategorieId] = useState<string>("");
  const [prix, setPrix] = useState("");
  const [etat, setEtat] = useState("Neuf (jamais utilisé)");
  const [commune, setCommune] = useState("Treichville");
  const [quartier, setQuartier] = useState("Av. 24 Rue 23");
  const [telephone, setTelephone] = useState("");
  const [description, setDescription] = useState("");
  const [photosFiles, setPhotosFiles] = useState<File[]>([]);
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    if (!ouvert) return;
    supabase
      .from("categories")
      .select("id, nom, icone")
      .order("id")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setCategories(data as Categorie[]);
          if (!categorieId) setCategorieId(String(data[0].id));
        }
      });

    supabase.auth.getUser().then(async ({ data }) => {
      const uid = data.user?.id;
      if (!uid) return;
      const { data: prof } = await supabase
        .from("utilisateurs")
        .select("telephone")
        .eq("id", uid)
        .maybeSingle();
      if (prof?.telephone && !telephone) setTelephone(prof.telephone);
    });
  }, [ouvert, categorieId, telephone]);

  function appliquerModele(m: ModeleProduit) {
    setTitre(m.titre);
    setPrix(String(m.prix));
    setEtat("Neuf (jamais utilisé)");
    setCommune("Treichville");
    setQuartier("Av. 24 Rue 23");
    setDescription(m.description);
    const catTrouvee = categories.find((c) =>
      c.nom.toLowerCase().includes(m.motCleCategorie)
    );
    if (catTrouvee) setCategorieId(String(catTrouvee.id));
  }

  const [seedingEnCours, setSeedingEnCours] = useState(false);

  async function lancerSeeding30Annonces() {
    if (seedingEnCours) return;
    setErreur("");
    setMessage("");
    setSeedingEnCours(true);

    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) {
      setErreur("Session administrateur expirée.");
      setSeedingEnCours(false);
      return;
    }

    const { data: prof } = await supabase
      .from("utilisateurs")
      .select("telephone")
      .eq("id", uid)
      .maybeSingle();

    const telAdmin = prof?.telephone || telephone.trim() || "0707000000";

    function trouverCat(kws: string[]) {
      for (const kw of kws) {
        const c = categories.find((cat) => cat.nom.toLowerCase().includes(kw));
        if (c) return Number(c.id);
      }
      return categories[0] ? Number(categories[0].id) : null;
    }

    let ajoutees = 0;
    for (const item of ANNONCES_SEED_ABIDJAN) {
      const { data: existe } = await supabase
        .from("annonces")
        .select("id")
        .eq("titre", item.titre)
        .maybeSingle();

      if (existe) continue;

      const { error: insErr } = await supabase.from("annonces").insert([
        {
          user_id: uid,
          categorie_id: trouverCat(item.kw),
          titre: item.titre,
          description: item.desc,
          prix: item.prix,
          etat: item.etat,
          commune: item.commune,
          quartier: item.quartier,
          telephone: telAdmin,
          photos: [item.photo],
          statut: "active",
          booste: item.booste,
        },
      ]);

      if (!insErr) ajoutees++;
    }

    setSeedingEnCours(false);
    setMessage(`${ajoutees} annonces premium Abidjan ajoutées sur la page d'accueil !`);
  }

  async function publierAnnonce(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    setMessage("");
    setChargement(true);

    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) {
      setErreur("Session administrateur expirée.");
      setChargement(false);
      return;
    }

    const urlsPhotos: string[] = [];
    for (const file of photosFiles.slice(0, 4)) {
      const ext = file.name.split(".").pop() || "jpg";
      const chemin = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("annonces")
        .upload(chemin, file, { upsert: true });
      if (!upErr) {
        const { data: pub } = supabase.storage.from("annonces-photos").getPublicUrl(chemin);
        if (pub?.publicUrl) urlsPhotos.push(pub.publicUrl);
      }
    }

    const { error: insErr } = await supabase.from("annonces").insert([
      {
        user_id: uid,
        categorie_id: categorieId ? Number(categorieId) : null,
        titre: titre.trim(),
        description: description.trim() || null,
        prix: parseInt(prix.replace(/\D/g, ""), 10) || 0,
        etat,
        commune,
        quartier: quartier.trim() || null,
        telephone: telephone.trim(),
        photos: urlsPhotos,
        statut: "active",
      },
    ]);

    setChargement(false);

    if (insErr) {
      setErreur(insErr.message);
      return;
    }

    setMessage(`Annonce « ${titre.trim()} » publiée sur DJASSA Abidjan !`);
    setTitre("");
    setPrix("");
    setDescription("");
    setPhotosFiles([]);
  }
  return (
    <div className="bg-white rounded-2xl border border-emerald-100 p-4 sm:p-5 shadow-2xs mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-black text-gray-900">
            📦 Publier rapidement un article (Boutique / Partenaire autorisé)
          </h2>
          <p className="text-xs text-gray-500">
            Ajoutez vos produits en stock (ex. accessoires Oraimo Treichville) avec modèles pré-remplis
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOuvert(!ouvert)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl transition"
        >
          {ouvert ? "Fermer" : "+ Ajouter un article"}
        </button>
      </div>

      {ouvert && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
            <div>
              <p className="text-xs font-bold text-emerald-950">Vitrine marché Abidjan (30 annonces variées)</p>
              <p className="text-[11px] text-emerald-800">Remplit automatiquement les rayons et communes d&apos;Abidjan (dont 6 à la une)</p>
            </div>
            <button
              type="button"
              onClick={lancerSeeding30Annonces}
              disabled={seedingEnCours}
              className="bg-[#047857] hover:bg-[#059669] disabled:opacity-60 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              {seedingEnCours ? "Insertion en cours…" : "+ Remplir 30 annonces marché"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-gray-500">Modèles rapides :</span>
            {MODELES_ORAIMO.map((m) => (
              <button
                key={m.titre}
                type="button"
                onClick={() => appliquerModele(m)}
                className="text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full transition"
              >
                ⚡ {m.titre.split(" ").slice(0, 4).join(" ")} ({m.prix.toLocaleString("fr-FR")} F)
              </button>
            ))}
          </div>

          <form onSubmit={publierAnnonce} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              placeholder="Titre de l'article"
              className="border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm"
            />

            <select
              value={categorieId}
              onChange={(e) => setCategorieId(e.target.value)}
              className="border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icone ? `${c.icone} ` : ""}
                  {c.nom}
                </option>
              ))}
            </select>

            <input
              type="number"
              required
              min={0}
              value={prix}
              onChange={(e) => setPrix(e.target.value)}
              placeholder="Prix en FCFA (ex: 8000)"
              className="border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm"
            />

            <select
              value={etat}
              onChange={(e) => setEtat(e.target.value)}
              className="border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm bg-white"
            >
              {ETATS_ARTICLE.map((et) => (
                <option key={et} value={et}>
                  {et}
                </option>
              ))}
            </select>

            <select
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              className="border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm bg-white"
            >
              {COMMUNES_ABIDJAN.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={quartier}
              onChange={(e) => setQuartier(e.target.value)}
              placeholder="Quartier / Repère (ex: Av. 24 Rue 23)"
              className="border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm"
            />

            <input
              type="tel"
              required
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              placeholder="Numéro WhatsApp vendeur (ex: 07...)"
              className="border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm"
            />

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setPhotosFiles(Array.from(e.target.files || []))}
              className="border border-gray-300 rounded-xl px-3 py-1.5 text-xs bg-gray-50"
            />

            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description détaillée de l'article..."
              className="sm:col-span-2 border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm"
            />

            <div className="sm:col-span-2 flex items-center justify-between gap-3">
              <div>
                {erreur && <p className="text-xs text-red-600 font-medium">{erreur}</p>}
                {message && <p className="text-xs text-emerald-700 font-bold">✅ {message}</p>}
              </div>
              <button
                type="submit"
                disabled={chargement}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition disabled:opacity-50"
              >
                {chargement ? "Publication..." : "Publier maintenant"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}