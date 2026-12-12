import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";
import { normaliserNumeroCI, resoudreEmailIdentifiantDjassa } from "@/lib/identite";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";



function variantesTelephoneExactes(identifiant: string): string[] {
  const chiffres = identifiant.replace(/\D/g, "");
  if (chiffres.length < 8) return [identifiant.trim()];
  const local10 = chiffres.startsWith("225") && chiffres.length === 13 ? chiffres.slice(3) : chiffres;
  const intl13 = local10.length === 10 ? "225" + local10 : chiffres;
  return Array.from(new Set([identifiant.trim(), local10, intl13, "+" + intl13]));
}

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = SUPABASE_PUBLIC_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceKey) {
    return NextResponse.json({ error: "Clé serveur SUPABASE_SERVICE_ROLE_KEY manquante." }, { status: 500 });
  }

  const sbClient = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: userData } = await sbClient.auth.getUser(token);
  const adminUser = userData?.user;
  if (!adminUser) return NextResponse.json({ error: "Session invalide" }, { status: 401 });

  const estAdminMeta = adminUser.app_metadata?.role === "admin";
  let estAdminTable = false;
  if (!estAdminMeta) {
    const { data: roleRow } = await sbClient
      .from("user_roles")
      .select("role")
      .eq("user_id", adminUser.id)
      .eq("role", "admin")
      .maybeSingle();
    estAdminTable = Boolean(roleRow);
  }
  if (!estAdminMeta && !estAdminTable) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const { data: aalData } = await sbClient.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!aalData || aalData.currentLevel !== "aal2") {
    return NextResponse.json(
      { error: "Validation double authentification (2FA) requise." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const identifiant = String(body.identifiant || "").trim();
  const nouveauMotDePasse = String(body.nouveauMotDePasse || "").trim();

  if (!identifiant || nouveauMotDePasse.length < 8) {
    return NextResponse.json(
      { error: "Identifiant requis et mot de passe de 8 caractères minimum." },
      { status: 400 }
    );
  }

  const sbAdmin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Vérifier d'abord via la fonction RPC si le numéro est lié à un e-mail personnalisé
  let emailCible = resoudreEmailIdentifiantDjassa(identifiant);
  if (!identifiant.includes("@")) {
    const chiffres = identifiant.replace(/\D/g, "");
    const { data: emailRpc } = await sbAdmin.rpc("resoudre_email_par_telephone", {
      p_chiffres: chiffres,
    });
    if (typeof emailRpc === "string" && emailRpc) {
      emailCible = emailRpc.toLowerCase();
    }
  }

  let cible: { id: string; email?: string } | undefined;
  const { data: userMatch } = await sbAdmin
    .from("utilisateurs")
    .select("id")
    .in("telephone", variantesTelephoneExactes(identifiant))
    .maybeSingle();
  if (userMatch?.id) {
    const { data: uById } = await sbAdmin.auth.admin.getUserById(userMatch.id);
    if (uById?.user) cible = uById.user;
  }
  if (!cible) {
    const { data: pageUsers, error: listErr } = await sbAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (listErr) return NextResponse.json({ error: listErr.message }, { status: 500 });
    cible = pageUsers.users.find((u) => (u.email || "").toLowerCase() === emailCible);
  }
  if (!cible) {
    return NextResponse.json({ error: "Aucun compte trouvé pour cet identifiant." }, { status: 404 });
  }

  const { error: updErr } = await sbAdmin.auth.admin.updateUserById(cible.id, {
    password: nouveauMotDePasse,
  });
  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 });

  return NextResponse.json({ ok: true, email: emailCible });
}