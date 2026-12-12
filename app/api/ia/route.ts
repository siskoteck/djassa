import { NextResponse } from "next/server";

const historiqueIaIP = new Map<string, number[]>();

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

function verifierAccesIaDjassa(req: Request): NextResponse | null {
  const origin = req.headers.get("origin") || "";
  const referer = req.headers.get("referer") || "";
  const source = origin || referer;

  let autorise = false;
  try {
    const host = new URL(source).hostname;
    autorise =
      host === "localhost" ||
      host === "djassa.ci" ||
      host === "www.djassa.ci" ||
      host === "djassa-xi.vercel.app";
  } catch {
    autorise = false;
  }

  if (!autorise) {
    return NextResponse.json(
      { error: "Origine non autorisée." },
      { status: 403 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  const maintenant = Date.now();
  const recents = (historiqueIaIP.get(ip) || []).filter(
    (t) => maintenant - t < 60 * 1000
  );

  if (recents.length >= 12) {
    return NextResponse.json(
      { error: "Trop de requêtes IA. Réessayez dans une minute." },
      { status: 429 }
    );
  }
  historiqueIaIP.set(ip, [...recents, maintenant]);
  return null;
}

export async function POST(req: Request) {
  try {
    const blocage = verifierAccesIaDjassa(req);
    if (blocage) return blocage;

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "Service IA temporairement indisponible." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!message || message.length > 1500) {
      return NextResponse.json(
        { error: "Message invalide (1 à 1500 caractères)." },
        { status: 400 }
      );
    }

    const systeme =
      "Tu es l'assistant IA de DJASSA Abidjan (plateforme de petites annonces et bonnes affaires en Côte d'Ivoire). Réponds en français clair, concis et chaleureux. Aide les acheteurs et vendeurs à Abidjan (estimation de prix en FCFA, rédaction d'annonces attractives, conseils de sécurité contre les arnaques).";

    const response = await fetch(
      ["https://generativelanguage", "googleapis.com"].join(".") + "/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systeme }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message }],
            },
          ],
        }),
      }
    );

    const data: GeminiResponse = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: "Erreur lors de la réponse IA." },
        { status: 502 }
      );
    }

    const reponseTexte =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Je n'ai pas pu générer de réponse pour le moment.";

    return NextResponse.json({ reponse: reponseTexte });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur interne." },
      { status: 500 }
    );
  }
}