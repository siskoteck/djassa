"use client";

import Link from "next/link";
import { Home, LayoutGrid, Plus, Heart, Package, User } from "lucide-react";
import { BoutonInstallerApp } from "@/components/BoutonInstallerApp";
import { BoutonTheme } from "@/components/BoutonTheme";
import { NotificationBell } from "@/components/NotificationBell";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { obtenirFavorisIds } from "@/lib/favoris";

function NavbarDjassaContenu() {
  const pathname = usePathname() || "/";
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const connecte = Boolean(userId);
  const [estAdmin, setEstAdmin] = useState(false);
  const [nbFavoris, setNbFavoris] = useState(0);

  useEffect(() => {
    async function verifierUtilisateur(
      user: { id: string; email?: string; app_metadata?: Record<string, unknown> } | null | undefined
    ) {
      setUserId(user?.id);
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
    if (href === "/") return pathname === "/";
    if (href === "/compte-mobile") {
      return (
        pathname.startsWith("/mes-annonces") ||
        pathname.startsWith("/mon-compte") ||
        pathname.startsWith("/mon-profil") ||
        pathname.startsWith("/connexion") ||
        pathname.startsWith("/auth/")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function styleLienDesktop(href: string) {
    return estActif(href)
      ? "bg-[#15803D] text-white font-semibold px-3.5 py-2 rounded-lg transition whitespace-nowrap"
      : "text-[#1F2937] dark:text-[#F8FAFC] hover:text-[#15803D] dark:hover:text-[#34D399] hover:bg-gray-100 dark:hover:bg-[#111827] font-medium px-3.5 py-2 rounded-lg transition whitespace-nowrap";
  }

  function styleOngletMobile(href: string) {
    return estActif(href)
      ? "flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-emerald-50 dark:bg-[#111827] text-[#15803D] dark:text-[#34D399] font-bold border border-emerald-200 dark:border-[#059669]/50 transition"
      : "flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg text-gray-600 dark:text-[#94A3B8] hover:text-[#15803D] dark:hover:text-[#34D399] font-medium transition";
  }

  return (
    <>
      <header className="bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur-md border-b border-gray-200 dark:border-[#1F2937] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/" onClick={handleClicAccueil} className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-2 bg-[#15803D] text-white px-2.5 py-1 rounded-lg">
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
                    stroke="#FBBF24"
                    strokeWidth="2.2"
                  />
                  <circle cx="7.5" cy="7.5" r="1.5" fill="#FBBF24" />
                </svg>
                <span className="text-base sm:text-lg font-black tracking-tight">
                  DJASSA
                </span>
              </span>
              <span className="hidden sm:inline-block text-xs font-semibold bg-[#FAFAF7] dark:bg-slate-800 text-[#1F2937] dark:text-slate-200 border border-gray-200 dark:border-slate-700 px-2 py-0.5 rounded-md">
                Abidjan
              </span>
            </Link>
            <BoutonInstallerApp />
            <div className="hidden md:block">
              <BoutonTheme />
            </div>
          </div>

          <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-1 text-sm">
            <Link href="/" onClick={handleClicAccueil} className={styleLienDesktop("/")}>
              Accueil
            </Link>
            <Link href="/annonces" className={styleLienDesktop("/annonces")}>
              Catalogue
            </Link>
            <Link
              href="/favoris"
              className={`${styleLienDesktop("/favoris")} inline-flex items-center gap-1.5`}
            >
              <Heart className="w-4 h-4 stroke-[1.75]" />
              <span>Favoris{nbFavoris > 0 ? ` (${nbFavoris})` : ""}</span>
            </Link>
            {connecte && (
              <Link href="/mes-annonces" className={styleLienDesktop("/mes-annonces")}>
                Mes annonces
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <NotificationBell userId={userId} />

            <div className="md:hidden">
              <BoutonTheme />
            </div>

            {estAdmin && (
              <Link
                href="/admin"
                className={`text-xs font-bold px-3 py-2 rounded-lg transition ${
                  estActif("/admin")
                    ? "bg-[#15803D] text-white"
                    : "bg-[#1F2937] hover:bg-gray-800 text-white"
                }`}
              >
                Admin
              </Link>
            )}

            <Link
              href="/publier"
              className="hidden sm:inline-flex items-center gap-1 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white transition"
            >
              + Vendre
            </Link>

            {connecte ? (
              <Link
                href="/mon-compte"
                className={`text-xs sm:text-sm font-semibold px-3 py-2 rounded-lg border transition ${
                  estActif("/mon-compte")
                    ? "bg-emerald-50 dark:bg-emerald-500/15 border-[#15803D] text-[#15803D] dark:text-emerald-400"
                    : "border-gray-200 dark:border-slate-700 hover:bg-[#FAFAF7] dark:hover:bg-slate-800 text-[#1F2937] dark:text-slate-100"
                }`}
              >
                Compte
              </Link>
            ) : (
              <Link
                href="/connexion"
                className={`text-xs sm:text-sm font-semibold px-3 py-2 rounded-lg border transition ${
                  estActif("/connexion")
                    ? "bg-emerald-50 dark:bg-emerald-500/15 border-[#15803D] text-[#15803D] dark:text-emerald-400"
                    : "border-gray-200 dark:border-slate-700 hover:bg-[#FAFAF7] dark:hover:bg-slate-800 text-[#1F2937] dark:text-slate-100"
                }`}
              >
                Connexion
              </Link>
            )}
          </div>
        </div>
        <div className="djassa-bande-pagne" aria-hidden="true" />
      </header>
      <nav
        aria-label="Navigation principale mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 dark:bg-[#0B1220] border-t border-gray-200 dark:border-[#1F2937] px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-center text-[11px] gap-1">
          <Link href="/" onClick={handleClicAccueil} className={styleOngletMobile("/")}>
            <Home className="w-5 h-5 stroke-[1.75]" />
            <span>Accueil</span>
          </Link>

          <Link href="/annonces" className={styleOngletMobile("/annonces")}>
            <LayoutGrid className="w-5 h-5 stroke-[1.75]" />
            <span>Catalogue</span>
          </Link>

          <Link
            href="/publier"
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg font-bold transition ${
              estActif("/publier")
                ? "bg-[#166534] text-white"
                : "bg-[#15803D] hover:bg-[#166534] text-white"
            }`}
          >
            <Plus className="w-5 h-5 stroke-[2.2]" />
            <span>Vendre</span>
          </Link>

          <Link href="/favoris" className={styleOngletMobile("/favoris")}>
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
            className={styleOngletMobile("/compte-mobile")}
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
    <Suspense fallback={<div className="h-14 md:h-16 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-slate-800" />}>
      <NavbarDjassaContenu />
    </Suspense>
  );
}
