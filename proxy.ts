import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const ROUTES_PROTEGEES = [
  "/mon-compte",
  "/mon-profil",
  "/mes-annonces",
  "/publier",
  "/admin",
];

/* DJASSA RATE LIMIT ROUTES SENSIBLES */
const djassaBuckets = new Map<string, { count: number; resetAt: number }>();

function verifierDebitRouteSensible(req: NextRequest): NextResponse | null {
  const path = req.nextUrl.pathname;
  const estSensible =
    path.startsWith("/api/admin") ||
    (req.method === "POST" &&
      (path.startsWith("/publier") ||
        path.startsWith("/auth/register") ||
        path.startsWith("/admin")));

  if (!estSensible) return null;

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "inconnu";

  const limite = path.startsWith("/api/admin") || path.startsWith("/admin") ? 20 : 8;
  const cle = `${ip}:${path}`;
  const maintenant = Date.now();
  const entree = djassaBuckets.get(cle);

  if (!entree || maintenant > entree.resetAt) {
    djassaBuckets.set(cle, { count: 1, resetAt: maintenant + 60_000 });
    return null;
  }

  if (entree.count >= limite) {
    return NextResponse.json(
      { error: "Trop de tentatives. Veuillez patienter 1 minute." },
      { status: 429 }
    );
  }

  entree.count += 1;
  return null;
}
export async function proxy(request: NextRequest) {
  const blocageDebit = verifierDebitRouteSensible(request);
  if (blocageDebit) return blocageDebit;

  const { pathname } = request.nextUrl;

  const estProtegee = ROUTES_PROTEGEES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    SUPABASE_PUBLIC_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: { headers: request.headers },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (estProtegee && !user) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (pathname === "/admin" || pathname.startsWith("/admin/"))) {
    const roleAppMeta = user.app_metadata?.role;
    let estAdmin = roleAppMeta === "admin";

    if (!estAdmin) {
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      estAdmin = roleRow?.role === "admin";
    }

    if (!estAdmin) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/mon-compte/:path*",
    "/mon-profil/:path*",
    "/mes-annonces/:path*",
    "/publier/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/ia/:path*",
    "/auth/:path*",
  ],
};