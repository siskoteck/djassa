"use client";

import Link from "next/link";
import { Home, LayoutGrid, Plus, Heart, Package, User } from "lucide-react";
import { BoutonInstallerApp } from "@/components/BoutonInstallerApp";
import { BoutonTheme } from "@/components/BoutonTheme";
import { TutorielInAppDjassa } from "@/components/TutorielInAppDjassa";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { obtenirFavorisIds } from "@/lib/favoris";

function NavbarDjassaContenu() {
  const pathname = usePathname() || "/";
  const [connecte, setConnecte] = useState(false);
  const [estAdmin, setEstAdmin] = useState(false);
  const [nbFavoris, setNbFavoris] = useState(0);

  useEffect(() => {
    async function verifierUtilisateur(user: { id: string; email?: string; app_metadata?: Record<string, unknown> } | null | undefined) {
      setConnecte(Boolean(user));
      if (!user) {
        setEstAdmin(false);
        return;
      }
      if (user.app_metadata?.role === "admin" || user.email?.toLowerCase() === "admin") {
        setEstAdmin(true);
        return;
      }
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      setEstAdmin(roleRow?.role === "admin");
    }

    supabase.auth.getSession().then(({ data }) => {
      verifierUtilisateur(data.session?.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      verifierUtilisateur(session?.user);
    });

    function majFavoris() {
      setNbFavoris(obtenirFavorisIds().length);
    }

    majFavoris();
    window.addEventListener("djassa-favoris-maj", majFavoris);
    window.addEventListener("storage", majFavoris);

    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener("djassa-favoris-maj", majFavoris);
      window.removeEventListener("storage", majFavoris);
    };
  }, []);

  function handleClicAccueil(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function estActif(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  function styleLienDesktop(href: string) {
    return estActif(href)
      ? "bg-emerald-100 text-emerald-900 font-extrabold px-3.5 py-2 rounded-xl transition"
      : "text-gray-700 hover:text-emerald-700 hover:bg-gray-50 font-semibold px-3.5 py-2 rounded-xl transition";
  }

  function styleOngletMobile(href: string) {
    return estActif(href)
      ? "flex flex-col items-center justify-center gap-0.5 text-emerald-700 font-extrabold"
      : "flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-emerald-700 font-medium";
  }

  return (
    <>
      {/* Barre supérieure (Desktop + Mobile épuré) */}
      <header className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/" onClick={handleClicAccueil} className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-2 bg-[#064E3B] text-white px-2.5 py-1 rounded-lg shadow-2xs">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path
                    d="M3 11.5V5a2 2 0 0 1 2-2h6.5a2 2 0 0 1 1.41.59l7.5 7.5a2 2 0 0 1 0 2.82l-6.5 6.5a2 2 0 0 1-2.82 0l-7.5-7.5A2 2 0 0 1 3 11.5Z"
                    stroke="#F59E0B"
                    strokeWidth="2.2"
                  />
                  <circle cx="7.5" cy="7.5" r="1.5" fill="#F59E0B" />
                </svg>
                <span className="text-base sm:text-lg font-black tracking-tight">
                  DJASSA
                </span>
              </span>
              <span className="hidden sm:inline-block text-[11px] font-semibold text-stone-600">
                Abidjan
              </span>
            </Link>
            <BoutonInstallerApp />
            
          </div>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center gap-1.5 text-sm">
            <Link href="/" onClick={handleClicAccueil} className={styleLienDesktop("/")}>
              Accueil
            </Link>
            <Link href="/annonces" className={styleLienDesktop("/annonces")}>
              Catalogue
            </Link>
            <Link href="/favoris" className={styleLienDesktop("/favoris")}>
              ❤️ Favoris{nbFavoris > 0 ? ` (${nbFavoris})` : ""}
            </Link>
            {connecte && (
              <Link
                href="/mes-annonces"
                className={styleLienDesktop("/mes-annonces")}
              >
                Mes annonces
              </Link>
            )}
          </nav>

          {/* Actions droites */}
          <div className="flex items-center gap-2">
            

            {estAdmin && (
              <Link
                href="/admin"
                className={`text-xs font-extrabold px-3 py-2 rounded-xl transition ${
                  estActif("/admin")
                    ? "bg-emerald-700 text-white ring-2 ring-emerald-300"
                    : "bg-gray-900 hover:bg-gray-800 text-white"
                }`}
              >
                Admin
              </Link>
            )}

            <Link
              href="/publier"
              className={`hidden sm:inline-flex items-center gap-1 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition shadow-xs ${
                estActif("/publier")
                  ? "bg-emerald-800 text-white ring-2 ring-emerald-300"
                  : "bg-emerald-800 hover:bg-emerald-700 text-white"
              }`}
            >
              + Vendre
            </Link>

            {connecte ? (
              <Link
                href="/mon-compte"
                className={`text-xs sm:text-sm font-bold px-3 sm:px-3.5 py-2 rounded-xl border transition ${
                  estActif("/mon-compte")
                    ? "bg-emerald-100 border-emerald-400 text-emerald-900"
                    : "border-gray-300 hover:bg-gray-50 text-gray-800"
                }`}
              >
                Compte
              </Link>
            ) : (
              <Link
                href="/connexion"
                className={`text-xs sm:text-sm font-bold px-3 sm:px-3.5 py-2 rounded-xl border transition ${
                  estActif("/connexion")
                    ? "bg-emerald-100 border-emerald-400 text-emerald-900"
                    : "border-gray-300 hover:bg-gray-50 text-gray-800"
                }`}
              >
                Connexion
              </Link>
            )}
          </div>
        </div>
        <div className="djassa-bande-pagne" aria-hidden="true" />
      </header>

      {/* Barre de navigation inférieure fixe sur Mobile (App-like) */}
      <nav
        aria-label="Navigation principale mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#0B1220] border-t border-[#1F2937] px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-end text-[10px]">
          <Link
            href="/"
            onClick={handleClicAccueil}
            className={`flex flex-col items-center justify-center gap-0.5 py-0.5 ${
              estActif("/") ? "text-[#34D399] font-semibold" : "text-[#94A3B8]"
            }`}
          >
            <Home className="w-5 h-5 stroke-[1.75]" />
            <span>Accueil</span>
          </Link>

          <Link
            href="/annonces"
            className={`flex flex-col items-center justify-center gap-0.5 py-0.5 ${
              estActif("/annonces") ? "text-[#34D399] font-semibold" : "text-[#94A3B8]"
            }`}
          >
            <LayoutGrid className="w-5 h-5 stroke-[1.75]" />
            <span>Catalogue</span>
          </Link>

          <Link
            href="/publier"
            className="flex flex-col items-center justify-center gap-0.5 -mt-3"
          >
            <span className="w-10 h-10 rounded-full bg-[#047857] hover:bg-[#059669] text-[#F8FAFC] border-2 border-[#0B1220] flex items-center justify-center active:scale-95 transition">
              <Plus className="w-5 h-5 stroke-[2]" />
            </span>
            <span className="font-semibold text-[#34D399]">Vendre</span>
          </Link>

          <Link
            href="/favoris"
            className={`flex flex-col items-center justify-center gap-0.5 py-0.5 ${
              estActif("/favoris") ? "text-[#34D399] font-semibold" : "text-[#94A3B8]"
            }`}
          >
            <span className="relative">
              <Heart className="w-5 h-5 stroke-[1.75]" />
              {nbFavoris > 0 && (
                <span className="absolute -top-1 -right-2 bg-[#D97706] text-white text-[9px] font-bold min-w-[14px] h-3.5 px-1 rounded-full flex items-center justify-center">
                  {nbFavoris}
                </span>
              )}
            </span>
            <span>Favoris</span>
          </Link>

          <Link
            href={connecte ? "/mes-annonces" : "/connexion"}
            className={`flex flex-col items-center justify-center gap-0.5 py-0.5 ${
              estActif(connecte ? "/mes-annonces" : "/connexion")
                ? "text-[#34D399] font-semibold"
                : "text-[#94A3B8]"
            }`}
          >
            {connecte ? (
              <Package className="w-5 h-5 stroke-[1.75]" />
            ) : (
              <User className="w-5 h-5 stroke-[1.75]" />
            )}
            <span>{connecte ? "Annonces" : "Compte"}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}

export function NavbarDjassa() {
  return (
    <Suspense fallback={<div className="h-16 bg-white border-b" />}>
      <NavbarDjassaContenu />
    </Suspense>
  );
}