import { BandeauCookiesDjassa } from "@/components/BandeauCookiesDjassa";
import { PwaManagerDjassa } from "@/components/PwaManagerDjassa";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { TrackerVisite } from "@/components/TrackerVisite";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { NavbarDjassa } from "@/components/NavbarDjassa";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#059669",
};

export const metadata: Metadata = {
  title:
    "DJASSA Abidjan — Petites annonces, bonnes affaires & achats en Côte d'Ivoire",
  description:
    "Achetez et vendez rapidement téléphones, voitures, meubles, vêtements et immobilier à Abidjan (Treichville, Cocody, Yopougon, Marcory, Plateau...).",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "DJASSA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
            <head>
        {process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <>
            <link rel="preconnect" href={process.env.NEXT_PUBLIC_SUPABASE_URL} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_SUPABASE_URL} />
          </>
        )}
      </head>
      <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem("djassa-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}}catch(e){}})();` }} />
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#FAFAF7] dark:bg-[#0B1220] text-[#1F2937] dark:text-slate-100 min-h-screen flex flex-col`}
      >
        <PwaManagerDjassa />
        <NavbarDjassa />
        <main className="flex-1">{children}</main>
        <BandeauCookiesDjassa />
        <footer className="bg-gray-900 text-gray-600 text-xs py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-bold text-white">
              DJASSA Côte d&apos;Ivoire — Le marché des bonnes affaires à Abidjan
            </p>

            <div className="flex flex-wrap items-center justify-center gap-5 font-semibold">
              <Link href="/cgu" className="hover:text-emerald-400 transition">
                Conditions Générales (CGU)
              </Link>
              <Link
                href="/confidentialite"
                className="hover:text-emerald-400 transition"
              >
                Confidentialité
              </Link>
              <Link
                href="/contact"
                className="hover:text-emerald-400 transition"
              >
                Contact
              </Link>
            </div>

            <p>© 2026 DJASSA. Tous droits réservés.</p>
          </div>
        </footer>
              <Analytics />
        <Suspense fallback={null}><TrackerVisite /></Suspense>
      </body>
    </html>
  );
}
