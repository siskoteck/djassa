import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { genererLienWhatsAppAchat } from "@/lib/whatsapp";

const fenetreRateLimit = new Map<string, { count: number; resetAt: number }>();
const LIMITE_PAR_MINUTE = 12;

function verifierRateLimit(ip: string): boolean {
  const maintenant = Date.now();
  const entree = fenetreRateLimit.get(ip);

  if (!entree || maintenant > entree.resetAt) {
    fenetreRateLimit.set(ip, { count: 1, resetAt: maintenant + 60_000 });
    return true;
  }

  if (entree.count >= LIMITE_PAR_MINUTE) {
    return false;
  }

  entree.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "inconnu";

  if (!verifierRateLimit(ip)) {
    return NextResponse.json(
      { error: "Trop de demandes de contact. Réessayez dans 1 minute." },
      { status: 429 }
    );
  }

  let body: { annonceId?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const annonceId = String(body.annonceId || "").trim();
  if (!annonceId) {
    return NextResponse.json({ error: "Identifiant d'annonce manquant." }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: "Configuration serveur incomplète." }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data: annonce, error } = await supabase
    .from("annonces")
    .select("id, titre, telephone, statut")
    .eq("id", annonceId)
    .maybeSingle();

  if (error || !annonce || annonce.statut !== "active" || !annonce.telephone) {
    return NextResponse.json({ error: "Contact indisponible." }, { status: 404 });
  }

  const url = genererLienWhatsAppAchat(annonce.telephone, annonce.titre);
  if (!url) {
    return NextResponse.json({ error: "Numéro WhatsApp invalide." }, { status: 400 });
  }

  return NextResponse.json({ url });
}