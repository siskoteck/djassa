import { supabase } from "@/lib/supabase";

const CLE_LOCAL = "djassa_favoris";

export function lireFavorisLocaux(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const brut = localStorage.getItem(CLE_LOCAL);
    const parsed = brut ? JSON.parse(brut) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function ecrireFavorisLocaux(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CLE_LOCAL, JSON.stringify(Array.from(new Set(ids))));
  } catch {}
}

export async function chargerFavorisSynchronises(): Promise<string[]> {
  const locaux = lireFavorisLocaux();
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user?.id;
  if (!uid) return locaux;

  const { data: distants } = await supabase
    .from("favoris_annonces")
    .select("annonce_id")
    .eq("user_id", uid);

  const idsDistants = (distants || []).map((r) => String(r.annonce_id));
  const fusion = Array.from(new Set([...idsDistants, ...locaux]));

  // Pousser les éventuels favoris locaux non encore sauvegardés en base
  const manquants = locaux.filter((id) => !idsDistants.includes(id));
  if (manquants.length > 0) {
    await supabase
      .from("favoris_annonces")
      .upsert(
        manquants.map((annonce_id) => ({ user_id: uid, annonce_id })),
        { onConflict: "user_id,annonce_id" }
      );
  }

  ecrireFavorisLocaux(fusion);
  return fusion;
}

export async function basculerFavoriSynchronise(annonceId: string): Promise<string[]> {
  const idStr = String(annonceId);
  const actuels = lireFavorisLocaux();
  const existe = actuels.includes(idStr);
  const suivants = existe
    ? actuels.filter((x) => x !== idStr)
    : [...actuels, idStr];

  ecrireFavorisLocaux(suivants);

  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user?.id;
  if (uid) {
    if (existe) {
      await supabase
        .from("favoris_annonces")
        .delete()
        .eq("user_id", uid)
        .eq("annonce_id", idStr);
    } else {
      await supabase
        .from("favoris_annonces")
        .upsert({ user_id: uid, annonce_id: idStr }, { onConflict: "user_id,annonce_id" });
    }
  }

  return suivants;
}