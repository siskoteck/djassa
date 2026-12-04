import Link from "next/link";

type EmptyAnnoncesProps = {
  titre?: string;
  sousTitre?: string;
  afficherBoutonPublier?: boolean;
  afficherExemples?: boolean;
};

export function EmptyAnnonces({
  titre = "Aucune annonce ici pour le moment",
  sousTitre = "Soyez le premier à publier dans cette catégorie. Publication 100 % gratuite • Contact WhatsApp direct.",
  afficherBoutonPublier = true,
  afficherExemples = true,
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

      {afficherBoutonPublier && (
        <div className="mt-6">
          <Link
            href="/publier"
            className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-2xl shadow-sm transition"
          >
            + Déposer une annonce
          </Link>
        </div>
      )}

      {afficherExemples && (
        <div className="mt-8">
          <p className="text-xs font-extrabold uppercase tracking-wide text-gray-500 mb-3">
            Ça se vend bien sur DJASSA
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              "📱 Téléphones",
              "👗 Mode",
              "🛋️ Maison",
              "💻 Informatique",
              "🚗 Véhicules",
            ].map((item) => (
              <span
                key={item}
                className="inline-flex items-center rounded-full bg-white border border-emerald-100 px-3 py-1.5 text-xs font-bold text-gray-700"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-emerald-800">
        <span>✅ Gratuit</span>
        <span>💬 WhatsApp direct</span>
        <span>📍 Abidjan</span>
      </div>
    </div>
  );
}
