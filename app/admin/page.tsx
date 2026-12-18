"use client";
import Image from "next/image";
import { AdminResetPasswordBox } from "@/components/admin/AdminResetPasswordBox";
import { GardeMfaAdmin } from "@/components/admin/GardeMfaAdmin";

import { AdminAjoutRapideAnnonce } from "@/components/admin/AdminAjoutRapideAnnonce";
import { AdminPhotosAnnonceModal } from "@/components/admin/AdminPhotosAnnonceModal";

import { StatistiquesVisiteursAdmin } from "@/components/admin/StatistiquesVisiteursAdmin";
import { RelanceVendeursInactifsAdmin } from "@/components/admin/RelanceVendeursInactifsAdmin";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface AnnonceAdmin {
  id: string;
  created_at: string;
  titre: string;
  prix: number;
  commune: string;
  telephone: string | null;
  statut: string;
  booste: boolean;
  photos?: string[];
}

interface VendeurAdmin {
  id: string;
  created_at: string;
  nom: string;
  email: string | null;
  telephone: string | null;
  commune: string | null;
  verifie: boolean;
}

interface MessageContactAdmin {
  id: string;
  created_at: string;
  nom: string;
  telephone: string | null;
  email: string | null;
  sujet: string;
  message: string;
  lu: boolean;
}

interface BanniereAdmin {
  id: string;
  created_at: string;
  titre: string;
  sous_titre: string | null;
  image_url: string;
  lien_url: string | null;
  texte_bouton: string | null;
  active: boolean;
}

export default function AdminDjassaPage() {
  const router = useRouter();
  const [autorise, setAutorise] = useState(false);
  const [loading, setLoading] = useState(true);
  const [onglet, setOnglet] = useState<
    "annonces" | "vendeurs" | "messages" | "bannieres"
  >("annonces");

  const [annonces, setAnnonces] = useState<AnnonceAdmin[]>([]);
  const [vendeurs, setVendeurs] = useState<VendeurAdmin[]>([]);
  const [messages, setMessages] = useState<MessageContactAdmin[]>([]);
  const [bannieres, setBannieres] = useState<BanniereAdmin[]>([]);
  const [nbPushActifs, setNbPushActifs] = useState<number>(0);
  const [filtreSignalements, setFiltreSignalements] = useState<boolean>(false);
  const [recherche, setRecherche] = useState("");
  const [annoncePhotosActive, setAnnoncePhotosActive] = useState<AnnonceAdmin | null>(null);

  const [banTitre, setBanTitre] = useState("");
  const [banSousTitre, setBanSousTitre] = useState("");
  const [banLien, setBanLien] = useState("/annonces");
  const [banTexteBtn, setBanTexteBtn] = useState("Découvrir");
  const [banFichier, setBanFichier] = useState<File | null>(null);
  const [banEnvoi, setBanEnvoi] = useState(false);

  const [ancienMdp, setAncienMdp] = useState("");
  const [nouveauMdp, setNouveauMdp] = useState("");
  const [verifMdpEnCours, setVerifMdpEnCours] = useState(false);
  const [msgMdp, setMsgMdp] = useState("");
  useEffect(() => {
    async function chargerAdmin() {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (!user) {
        router.replace("/auth/login?redirect=/admin");
        return;
      }

      let estAdmin = user.app_metadata?.role === "admin";
      if (!estAdmin) {
        const { data: roleRow } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .maybeSingle();
        estAdmin = roleRow?.role === "admin";
      }

      if (!estAdmin) {
        router.replace("/");
        return;
      }

      setAutorise(true);

      const [resAnn, resVend, resMsg, resBan, resPush] = await Promise.all([
        supabase
          .from("annonces")
          .select("id, created_at, titre, prix, commune, telephone, statut, booste, photos")
          .order("created_at", { ascending: false }),
        supabase
          .from("utilisateurs")
          .select("id, created_at, nom, email, telephone, commune, verifie")
          .order("created_at", { ascending: false }),
        supabase
          .from("messages_contact")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("bannieres")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("push_subscriptions")
          .select("id", { count: "exact", head: true }),
      ]);

      if (resAnn.data) setAnnonces(resAnn.data as AnnonceAdmin[]);
      if (resVend.data) setVendeurs(resVend.data as VendeurAdmin[]);
      if (resMsg.data) setMessages(resMsg.data as MessageContactAdmin[]);
      if (resBan.data) setBannieres(resBan.data as BanniereAdmin[]);
      if (typeof resPush.count === "number") setNbPushActifs(resPush.count);
      setLoading(false);
    }

    chargerAdmin();
  }, [router]);

  async function toggleBoostAnnonce(id: string, boostActuel: boolean) {
    const nouveauBoost = !boostActuel;
    const { error } = await supabase
      .from("annonces")
      .update({ booste: nouveauBoost })
      .eq("id", id);

    if (!error) {
      setAnnonces((prev) =>
        prev.map((a) => (a.id === id ? { ...a, booste: nouveauBoost } : a))
      );
    }
  }

  async function supprimerAnnonceAdmin(id: string, titre: string) {
    if (!confirm(`Supprimer définitivement l'annonce "${titre}" ?`)) return;
    const { error } = await supabase.from("annonces").delete().eq("id", id);
    if (!error) {
      setAnnonces((prev) => prev.filter((a) => a.id !== id));
    }
  }

  async function toggleVendeurVerifie(id: string, verifieActuel: boolean) {
    const nouveauStatut = !verifieActuel;
    const { error } = await supabase
      .from("utilisateurs")
      .update({ verifie: nouveauStatut })
      .eq("id", id);

    if (!error) {
      setVendeurs((prev) =>
        prev.map((v) => (v.id === id ? { ...v, verifie: nouveauStatut } : v))
      );
    }
  }

  async function toggleMessageLu(id: string, luActuel: boolean) {
    const nouveauLu = !luActuel;
    const { error } = await supabase
      .from("messages_contact")
      .update({ lu: nouveauLu })
      .eq("id", id);

    if (!error) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, lu: nouveauLu } : m))
      );
    }
  }

  async function supprimerMessage(id: string) {
    if (!confirm("Supprimer ce message ?")) return;
    const { error } = await supabase
      .from("messages_contact")
      .delete()
      .eq("id", id);
    if (!error) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  }
  async function handleAjouterBanniere(e: React.FormEvent) {
    e.preventDefault();
    if (!banTitre.trim() || !banFichier) {
      console.warn("Veuillez renseigner un titre et sélectionner une image.");
      return;
    }

    setBanEnvoi(true);
    try {
      const ext = banFichier.name.split(".").pop() || "jpg";
      const chemin = `ban_${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("bannieres-images")
        .upload(chemin, banFichier, { upsert: true });

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from("bannieres-images")
        .getPublicUrl(chemin);

      const { data: nouvelleBan, error: insertErr } = await supabase
        .from("bannieres")
        .insert([
          {
            titre: banTitre.trim(),
            sous_titre: banSousTitre.trim() || null,
            image_url: urlData.publicUrl,
            lien_url: banLien.trim() || "/annonces",
            texte_bouton: banTexteBtn.trim() || "Découvrir",
            active: true,
          },
        ])
        .select("*")
        .single();

      if (insertErr) throw insertErr;

      if (nouvelleBan) {
        setBannieres((prev) => [nouvelleBan as BanniereAdmin, ...prev]);
      }
      setBanTitre("");
      setBanSousTitre("");
      setBanLien("/annonces");
      setBanTexteBtn("Découvrir");
      setBanFichier(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur upload bannière";
      console.warn(msg);
    } finally {
      setBanEnvoi(false);
    }
  }

  async function toggleBanniereActive(id: string, activeActuelle: boolean) {
    const nouvelEtat = !activeActuelle;
    const { error } = await supabase
      .from("bannieres")
      .update({ active: nouvelEtat })
      .eq("id", id);

    if (!error) {
      setBannieres((prev) =>
        prev.map((b) => (b.id === id ? { ...b, active: nouvelEtat } : b))
      );
    }
  }

  async function supprimerBanniere(id: string) {
    if (!confirm("Supprimer cette bannière ?")) return;
    const { error } = await supabase.from("bannieres").delete().eq("id", id);
    if (!error) {
      setBannieres((prev) => prev.filter((b) => b.id !== id));
    }
  }

  function lienWhatsAppReponse(tel: string | null, nomClient: string) {
    let chiffres = (tel || "").replace(/\D/g, "");
    if (chiffres.length === 10 && chiffres.startsWith("0")) {
      chiffres = "225" + chiffres;
    }
    const texte = encodeURIComponent(
      `Bonjour ${nomClient}, ici l'équipe DJASSA Abidjan suite à votre message.`
    );
    return `https://wa.me{chiffres}?text=${texte}`;
  }

  async function handleChangerMdp(e: React.FormEvent) {
    e.preventDefault();
    setMsgMdp("");

    if (!ancienMdp) {
      setMsgMdp("❌ Veuillez saisir votre ancien mot de passe.");
      return;
    }
    if (nouveauMdp.length < 6) {
      setMsgMdp("❌ Le nouveau mot de passe doit contenir 6 caractères minimum.");
      return;
    }

    setVerifMdpEnCours(true);

    const { data: sessionData } = await supabase.auth.getSession();
    const emailActuel = sessionData.session?.user?.email;

    if (!emailActuel) {
      setMsgMdp("❌ Session expirée, veuillez vous reconnecter.");
      setVerifMdpEnCours(false);
      return;
    }

    const { error: checkError } = await supabase.auth.signInWithPassword({
      email: emailActuel,
      password: ancienMdp,
    });

    if (checkError) {
      setMsgMdp("❌ L'ancien mot de passe est incorrect.");
      setVerifMdpEnCours(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: nouveauMdp });
    if (error) {
      setMsgMdp("❌ Erreur : " + error.message);
    } else {
      setMsgMdp("✅ Mot de passe administrateur mis à jour avec succès !");
      setAncienMdp("");
      setNouveauMdp("");
    }
    setVerifMdpEnCours(false);
  }
  if (loading || !autorise) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-gray-500">
        Vérification des droits administrateur DJASSA...
      </div>
    );
  }

  const annoncesFiltrees = annonces.filter((a) => {
    const q = recherche.trim().toLowerCase();
    if (!q) return true;
    return (
      a.titre.toLowerCase().includes(q) ||
      a.commune.toLowerCase().includes(q) ||
      (a.telephone || "").includes(q)
    );
  });

  const nbMessagesNonLus = messages.filter((m) => !m.lu).length;
  const nbSignalementsNonLus = messages.filter(
    (m) => !m.lu && (m.sujet || "").toLowerCase().includes("signaler")
  ).length;

  const messagesAffiches = filtreSignalements
    ? messages.filter((m) => (m.sujet || "").toLowerCase().includes("signaler"))
    : messages;

  const repartitionCommunes = Object.entries(
    annonces
      .filter((a) => a.statut === "active")
      .reduce<Record<string, number>>((acc, item) => {
        const c = (item.commune || "Abidjan").trim();
        acc[c] = (acc[c] || 0) + 1;
        return acc;
      }, {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <GardeMfaAdmin>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">
          ADMINISTRATION DJASSA ABIDJAN
        </span>
        <h1 className="text-3xl font-black text-gray-900 mt-2">
          Tableau de bord Administrateur
        </h1>
        <div className="mt-3 mb-4">
          <Link
            href="/qr-inscription"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shadow-xs transition"
          >
            <span>📱 Ouvrir &amp; télécharger le QR Code d&apos;inscription</span>
          </Link>
        </div>
        <AdminResetPasswordBox />
        <AdminAjoutRapideAnnonce />
        <div className="my-6"><StatistiquesVisiteursAdmin couleur="emerald" /></div>
        <RelanceVendeursInactifsAdmin />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase">
            Total Annonces
          </p>
          <p className="text-3xl font-black text-emerald-700 mt-1">
            {annonces.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase">
            Vendeurs inscrits
          </p>
          <p className="text-3xl font-black text-gray-900 mt-1">
            {vendeurs.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase">
            Messages ({nbMessagesNonLus} non lu{nbMessagesNonLus > 1 ? "s" : ""})
          </p>
          <p className="text-3xl font-black text-emerald-700 mt-1">
            {messages.length}
          </p>
          {nbSignalementsNonLus > 0 && (
            <p className="text-xs font-bold text-red-600 mt-1">
              🚩 {nbSignalementsNonLus} signalement(s)
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase">
            Bannières actives
          </p>
          <p className="text-3xl font-black text-amber-600 mt-1">
            {bannieres.filter((b) => b.active).length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm col-span-2 sm:col-span-1">
          <p className="text-xs font-bold text-gray-500 uppercase">
            Alertes Push
          </p>
          <p className="text-3xl font-black text-emerald-700 mt-1">
            {nbPushActifs}
          </p>
          <p className="text-xs text-gray-500 font-medium mt-1">
            appareil(s) abonné(s)
          </p>
        </div>
      </div>

      {repartitionCommunes.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-gray-500 mb-2.5">
            📍 Annonces actives par commune d&apos;Abidjan
          </p>
          <div className="flex flex-wrap gap-2">
            {repartitionCommunes.map(([communeNom, total]) => (
              <button
                key={communeNom}
                type="button"
                onClick={() => {
                  setOnglet("annonces");
                  setRecherche(communeNom);
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 transition cursor-pointer"
              >
                {communeNom} : <strong>{total}</strong>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setOnglet("annonces")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            onglet === "annonces"
              ? "bg-emerald-600 text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800"
          }`}
        >
          🛍️ Annonces ({annonces.length})
        </button>

        <button
          type="button"
          onClick={() => setOnglet("vendeurs")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            onglet === "vendeurs"
              ? "bg-emerald-600 text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800"
          }`}
        >
          👥 Vendeurs ({vendeurs.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setOnglet("messages");
            setFiltreSignalements(false);
          }}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            onglet === "messages" && !filtreSignalements
              ? "bg-emerald-600 text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800"
          }`}
        >
          📩 Messages ({messages.length})
          {nbMessagesNonLus > 0 && (
            <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
              {nbMessagesNonLus}
            </span>
          )}
        </button>

        {nbSignalementsNonLus > 0 && (
          <button
            type="button"
            onClick={() => {
              setOnglet("messages");
              setFiltreSignalements(true);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
              onglet === "messages" && filtreSignalements
                ? "bg-red-600 text-white"
                : "bg-red-50 border border-red-200 text-red-700 hover:bg-red-100"
            }`}
          >
            🚩 Signalements ({nbSignalementsNonLus})
          </button>
        )}

        <button
          type="button"
          onClick={() => setOnglet("bannieres")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            onglet === "bannieres"
              ? "bg-emerald-600 text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800"
          }`}
        >
          🖼️ Bannières ({bannieres.length})
        </button>
      </div>

      {onglet === "annonces" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un article, une commune ou un numéro..."
              className="w-full sm:w-96 border border-gray-300 rounded-xl px-4 py-2 text-sm"
            />
            {recherche && (
              <button
                type="button"
                onClick={() => setRecherche("")}
                className="text-xs font-bold text-emerald-700 hover:underline"
              >
                Effacer le filtre
              </button>
            )}
          </div>

          {annoncePhotosActive && (
            <AdminPhotosAnnonceModal
              annonceId={annoncePhotosActive.id}
              titre={annoncePhotosActive.titre}
              photosInitiales={Array.isArray(annoncePhotosActive.photos) ? annoncePhotosActive.photos : []}
              onClose={() => setAnnoncePhotosActive(null)}
              onSaved={(nouvellesPhotos) => {
                setAnnonces((prev) =>
                  prev.map((item) =>
                    item.id === annoncePhotosActive.id ? { ...item, photos: nouvellesPhotos } : item
                  )
                );
              }}
            />
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                  <th className="py-3 px-2">Article</th>
                  <th className="py-3 px-2">Prix</th>
                  <th className="py-3 px-2">Zone & Contact</th>
                  <th className="py-3 px-2">Mise en avant</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {annoncesFiltrees.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/70 transition">
                    <td className="py-3 px-2 font-bold text-gray-900">
                      <Link
                        href={`/annonces/${a.id}`}
                        className="hover:text-emerald-700 hover:underline"
                      >
                        {a.titre}
                      </Link>
                    </td>
                    <td className="py-3 px-2 font-extrabold text-emerald-700">
                      {a.prix > 0
                        ? a.prix.toLocaleString("fr-FR") + " FCFA"
                        : "À débattre"}
                    </td>
                    <td className="py-3 px-2 text-xs text-gray-600">
                      {a.commune} • {a.telephone || "—"}
                    </td>
                    <td className="py-3 px-2">
                      <button
                        type="button"
                        onClick={() => toggleBoostAnnonce(a.id, a.booste)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                          a.booste
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-600 hover:bg-emerald-50"
                        }`}
                      >
                        {a.booste ? "⭐ À la une (Retirer)" : "Booster en tête"}
                      </button>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        type="button"
                        onClick={() => setAnnoncePhotosActive(a)}
                        className="text-xs font-bold text-emerald-700 hover:underline mr-3"
                      >
                        🖼️ Photos ({Array.isArray(a.photos) ? a.photos.length : 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => supprimerAnnonceAdmin(a.id, a.titre)}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {onglet === "vendeurs" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                <th className="py-3 px-2">Vendeur / Boutique</th>
                <th className="py-3 px-2">Contact & E-mail</th>
                <th className="py-3 px-2">Commune</th>
                <th className="py-3 px-2">Badge Vérifié</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vendeurs.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/70 transition">
                  <td className="py-3 px-2 font-bold text-gray-900">{v.nom}</td>
                  <td className="py-3 px-2 text-xs text-gray-600">
                    {v.telephone || "—"} • {v.email || "—"}
                  </td>
                  <td className="py-3 px-2">{v.commune || "Abidjan"}</td>
                  <td className="py-3 px-2">
                    <button
                      type="button"
                      onClick={() => toggleVendeurVerifie(v.id, v.verifie)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                        v.verifie
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-100 text-gray-700 hover:bg-emerald-50"
                      }`}
                    >
                      {v.verifie ? "✓ Vérifié (Retirer)" : "Activer ✓ Vérifié"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {onglet === "messages" && (
        <div className="space-y-4">
          {messagesAffiches.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
              Aucun message reçu depuis la page Contact pour le moment.
            </div>
          ) : (
            messagesAffiches.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl border p-5 shadow-sm transition ${
                  m.lu
                    ? "bg-white border-gray-200"
                    : "bg-emerald-50/60 border-emerald-300"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {!m.lu && (
                        <span className="bg-emerald-600 text-white text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                          NOUVEAU
                        </span>
                      )}
                      <span className="text-xs font-bold bg-gray-100 text-gray-800 px-2.5 py-0.5 rounded-full">
                        {m.sujet}
                      </span>
                      <span className="text-xs text-gray-600">
                        {new Date(m.created_at).toLocaleString("fr-FR")}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-gray-900 text-base mt-2">
                      {m.nom}
                    </h3>
                    <p className="text-xs text-gray-600">
                      📞 {m.telephone || "Non renseigné"}
                      {m.email ? ` • ✉️ ${m.email}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {m.telephone && (
                      <a
                        href={lienWhatsAppReponse(m.telephone, m.nom)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition"
                      >
                        💬 Répondre WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleMessageLu(m.id, m.lu)}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                    >
                      {m.lu ? "Marquer non lu" : "✓ Marquer lu"}
                    </button>
                    <button
                      type="button"
                      onClick={() => supprimerMessage(m.id)}
                      className="text-xs font-bold text-red-600 px-3 py-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/15 transition"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>

                <p className="text-sm text-gray-800 mt-3 pt-3 border-t border-gray-200/70 whitespace-pre-line">
                  {m.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
      {onglet === "bannieres" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-gray-900 mb-4">
              ➕ Publier une nouvelle bannière sur l&apos;accueil DJASSA
            </h2>
            <form onSubmit={handleAjouterBanniere} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="field-page-1" className="block text-xs font-bold text-gray-700 mb-1">
                    Titre principal de la bannière *
                  </label>
                  <input
                    id="field-page-1"
                    type="text"
                    required
                    value={banTitre}
                    onChange={(e) => setBanTitre(e.target.value)}
                    placeholder="Ex: Grande Promo Rentrée à Abidjan !"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="field-page-2" className="block text-xs font-bold text-gray-700 mb-1">
                    Sous-titre (optionnel)
                  </label>
                  <input
                    id="field-page-2"
                    type="text"
                    value={banSousTitre}
                    onChange={(e) => setBanSousTitre(e.target.value)}
                    placeholder="Ex: Des milliers d'articles neufs et d'occasion à prix cassés"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="field-page-3" className="block text-xs font-bold text-gray-700 mb-1">
                    Image de la bannière *
                  </label>
                  <input
                    id="field-page-3"
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) =>
                      setBanFichier(e.target.files?.[0] ?? null)
                    }
                    className="block w-full text-xs text-gray-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white cursor-pointer"
                  />
                </div>

                <div>
                  <label htmlFor="field-page-4" className="block text-xs font-bold text-gray-700 mb-1">
                    Lien de redirection
                  </label>
                  <input
                    id="field-page-4"
                    type="text"
                    value={banLien}
                    onChange={(e) => setBanLien(e.target.value)}
                    placeholder="/annonces ou https://..."
                    className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="field-page-5" className="block text-xs font-bold text-gray-700 mb-1">
                    Texte du bouton
                  </label>
                  <input
                    id="field-page-5"
                    type="text"
                    value={banTexteBtn}
                    onChange={(e) => setBanTexteBtn(e.target.value)}
                    placeholder="Ex: Voir les offres"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={banEnvoi}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition disabled:opacity-50"
              >
                {banEnvoi
                  ? "Envoi de l'image..."
                  : "🖼️ Publier la bannière"}
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {bannieres.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col"
              >
                <div className="h-36 bg-gray-900 relative">
                  <Image
                    src={b.image_url}
                    alt={b.titre}
                    className="w-full h-full object-cover opacity-80"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                      b.active
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}
                  >
                    {b.active ? "🟢 Active sur l'accueil" : "⏸️ Masquée"}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">
                      {b.titre}
                    </h3>
                    {b.sous_titre && (
                      <p className="text-xs text-gray-600 mt-0.5">
                        {b.sous_titre}
                      </p>
                    )}
                    <p className="text-xs text-gray-600 mt-1">
                      Lien : {b.lien_url || "/annonces"}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => toggleBanniereActive(b.id, b.active)}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl border border-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                    >
                      {b.active ? "Désactiver" : "Activer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => supprimerBanniere(b.id)}
                      className="text-xs font-bold text-red-600 px-3 py-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/15"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm max-w-2xl">
        <h2 className="text-base font-extrabold text-gray-900 mb-3">
          🔐 Sécurité du compte administrateur
        </h2>
        <form
          onSubmit={handleChangerMdp}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            type="password"
            required
            value={ancienMdp}
            onChange={(e) => setAncienMdp(e.target.value)}
            placeholder="Ancien mot de passe *"
            className="border border-gray-300 rounded-xl px-4 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={nouveauMdp}
            onChange={(e) => setNouveauMdp(e.target.value)}
            placeholder="Nouveau mot de passe *"
            className="border border-gray-300 rounded-xl px-4 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={verifMdpEnCours}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition disabled:opacity-50"
          >
            {verifMdpEnCours ? "Vérification..." : "Mettre à jour"}
          </button>
        </form>
        {msgMdp && (
          <p
            className={`text-xs font-bold mt-2 ${
              msgMdp.startsWith("✅") ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {msgMdp}
          </p>
        )}
      </div>
    </div>
    </GardeMfaAdmin>
  );
}