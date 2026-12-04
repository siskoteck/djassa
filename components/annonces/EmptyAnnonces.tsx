import Link from "next/link";

type EmptyAnnoncesProps = {
  titre?: string;
  sousTitre?: string;
  afficherBoutonPublier?: boolean;
  afficherExemples?: boolean;
  onReinitialiser?: () => void;
};

export function EmptyAnnonces({
  titre = "Aucune annonce trouvée pour le moment",
  sousTitre = "Essayez une autre commune d'Abidjan ou soyez le premier à publier dans cette catégorie. Publication 100 % gratuite • Contact WhatsApp direct.",
  afficherBoutonPublier = true,
  afficherExemples = true,
  onReinitialiser,
}: EmptyAnnoncesProps) {
  return (
    <div className="w-full rounded-3xl border border-dashed border-emerald-200 bg-emerald-50/40 px-6 py-10 text-center">
      <div className="text-4xl mb-3">📦</div>

      <h3 className="text-lg sm:text-xl font-black text-gray-900">
        {titre}
      </h3>

      <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
        {sousTitre}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onReinitialiser && (
          <button
            type="button"
            onClick={onReinitialiser}
            className="inline-flex items-center justify-center bg-white border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-extrabold text-sm px-5 py-3 rounded-2xl transition"
          >
            ↺ Réinitialiser les filtres
          </button>
        )}

        {afficherBoutonPublier && (
          <Link
            href="/publier"
            className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base px-6 py-3 rounded-2xl shadow-sm transition"
          >
            + Déposer une annonce
          </Link>
        )}
      </div>

      {afficherExemples && (
        <div className="mt-8">
          <p className="text-xs font-extrabold uppercase tracking-wide text-gray-500 mb-3">
            Populaire à Abidjan
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: "📱 Téléphones", href: "/annonces" },
              { label: "📍 Treichville", href: "/annonces" },
              { label: "📍 Cocody", href: "/annonces" },
              { label: "📍 Yopougon", href: "/annonces" },
              { label: "🛋️ Maison", href: "/annonces" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex items-center rounded-full bg-white border border-emerald-100 hover:border-emerald-400 px-3 py-1.5 text-xs font-bold text-gray-700 transition"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-emerald-800">
        <span>✅ Gratuit</span>
        <span>💬 WhatsApp direct</span>
        <span>📍 District d&apos;Abidjan</span>
      </div>
    </div>
  );
}