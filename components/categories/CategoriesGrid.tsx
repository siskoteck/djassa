"use client";

import {
  Smartphone,
  Laptop,
  Car,
  Home,
  Shirt,
  Tv,
  Sofa,
  Wrench,
  Watch,
  Baby,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import type { Categorie } from "@/lib/types";

interface Props {
  categories: Categorie[];
  categorieId: number | "Toutes";
  setCategorieId: (id: number | "Toutes") => void;
}

function iconeCategorieSvg(nom: string) {
  const n = nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (n.includes("telephon") || n.includes("mobile") || n.includes("iphone")) {
    return <Smartphone className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("informat") || n.includes("pc") || n.includes("ordinateur")) {
    return <Laptop className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("auto") || n.includes("voitur") || n.includes("moto") || n.includes("vehicul")) {
    return <Car className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("immobil") || n.includes("maison") || n.includes("appart")) {
    return <Home className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("mode") || n.includes("vetement") || n.includes("chaussur")) {
    return <Shirt className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("electromenag") || n.includes("tv") || n.includes("audio") || n.includes("clim")) {
    return <Tv className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("meuble") || n.includes("deco")) {
    return <Sofa className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("bricol") || n.includes("outil") || n.includes("materiel")) {
    return <Wrench className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("montre") || n.includes("bijou") || n.includes("accessoir")) {
    return <Watch className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("enfant") || n.includes("bebe")) {
    return <Baby className="w-4 h-4 stroke-[1.75]" />;
  }
  if (n.includes("beaut") || n.includes("parfum") || n.includes("cosmet")) {
    return <Sparkles className="w-4 h-4 stroke-[1.75]" />;
  }
  return <ShoppingBag className="w-4 h-4 stroke-[1.75]" />;
}

export function CategoriesGrid({
  categories,
  categorieId,
  setCategorieId,
}: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base sm:text-lg font-bold text-[#1F2937] dark:text-slate-100">
          Explorer par catégorie
        </h2>
        {categorieId !== "Toutes" && (
          <button
            type="button"
            onClick={() => setCategorieId("Toutes")}
            className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
          >
            Toutes les catégories
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {categories.map((cat) => {
          const estActive = categorieId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategorieId(estActive ? "Toutes" : cat.id)}
              className={`px-3 py-2.5 rounded-xl border transition text-left flex items-center gap-2.5 cursor-pointer ${
                estActive
                  ? "bg-[#15803D] text-white border-[#15803D] font-semibold"
                  : "bg-white dark:bg-[#111827] hover:border-[#15803D] text-[#1F2937] dark:text-slate-200 border-gray-200 dark:border-slate-800"
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  estActive
                    ? "bg-white/20 text-white"
                    : "bg-[#FAFAF7] dark:bg-slate-800 text-[#15803D] dark:text-emerald-400 border border-gray-200/80 dark:border-slate-700"
                }`}
              >
                {iconeCategorieSvg(cat.nom)}
              </span>
              <span className="text-xs font-semibold leading-snug line-clamp-2">
                {cat.nom}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}