import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { oldEndpoint, newSubscription } = body as {
      oldEndpoint?: string;
      newSubscription?: {
        endpoint?: string;
        keys?: { p256dh?: string; auth?: string };
      };
    };

    if (
      !oldEndpoint ||
      !newSubscription?.endpoint ||
      !newSubscription?.keys?.p256dh ||
      !newSubscription?.keys?.auth
    ) {
      return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
    }
// --- FIN PARTIE 1 / 3 — PARTIE 1 OK ---
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: "Configuration manquante" }, { status: 500 });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    const { error } = await supabaseAdmin
      .from("push_subscriptions")
      .update({
        endpoint: newSubscription.endpoint,
        p256dh: newSubscription.keys.p256dh,
        auth: newSubscription.keys.auth,
        last_used_at: new Date().toISOString(),
      })
      .eq("endpoint", oldEndpoint);
// --- FIN PARTIE 2 / 3 — PARTIE 2 OK ---
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
// --- FIN PARTIE 3 / 3 — PARTIE 3 OK ---
