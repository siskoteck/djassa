"use client";

import { useEffect, useState } from "react";

export function BannierePromoOraimo() {
  const [afficherIframe, setAfficherIframe] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setAfficherIframe(true), 450);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      <div className="rounded-2xl overflow-hidden border border-lime-500/40 bg-[#0a0d10] shadow-md h-[350px] sm:h-[265px] md:h-[295px]">
        {afficherIframe ? (
          <iframe
            src="/promo/oraimo-abidjan.html?embed=1"
            title="Offre Flash Accessoires Oraimo Abidjan"
            className="w-full h-full border-0 block"
            loading="lazy" decoding="async"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-4 bg-gradient-to-br from-[#141f11] to-[#090c0f]">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-lime-400">
              100 % Original Oraimo • Treichville Abidjan
            </span>
            <p className="text-white font-black text-lg sm:text-2xl mt-1">
              Offre Flash Accessoires Oraimo
            </p>
          </div>
        )}
      </div>
    </section>
  );
}