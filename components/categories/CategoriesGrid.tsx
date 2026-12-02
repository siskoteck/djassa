import type { Categorie } from "@/lib/types";

interface Props {
  categories: Categorie[];
  categorieId: number | "Toutes";
  setCategorieId: (id: number | "Toutes") => void;
}

export function CategoriesGrid({
  categories,
  categorieId,
  setCategorieId,
}: Props) {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
          Explorer par catégorie
        </h2>
        {categorieId !== "Toutes" && (
          <button
            type="button"
            onClick={() => setCategorieId("Toutes")}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Voir toutes les catégories
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {categories.map((cat) => {
          const estActive = categorieId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategorieId(estActive ? "Toutes" : cat.id)}
              className={`min-h-[98px] sm:min-h-[106px] px-3 py-3.5 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 active:scale-95 text-center flex flex-col items-center justify-center gap-2 ${
                estActive
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-white hover:border-emerald-400 hover:shadow-xs text-gray-800 border-gray-200/90"
              }`}
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 transition-colors ${
                  estActive ? "bg-white/20" : "bg-emerald-50"
                }`}
              >
                {cat.icone || "🛍️"}
              </span>
              <span className="text-xs font-bold leading-snug line-clamp-2">
                {cat.nom}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}