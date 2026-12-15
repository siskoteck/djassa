"use client";

import { Drawer } from "vaul";
import { SlidersHorizontal, X } from "lucide-react";
import type { Categorie } from "@/lib/types";

interface Props {
  categories: Categorie[];
  categorieId: number | "Toutes";
  setCategorieId: (v: number | "Toutes") => void;
  communes: readonly string[];
  commune: string;
  setCommune: (v: string) => void;
  etats: readonly string[];
  etatFiltre: string;
  setEtatFiltre: (v: string) => void;
  prixMin: string;
  setPrixMin: (v: string) => void;
  prixMax: string;
  setPrixMax: (v: string) => void;
  tri: "recentes" | "prix_asc" | "prix_desc";
  setTri: (v: "recentes" | "prix_asc" | "prix_desc") => void;
  nbActifs: number;
  totalResultats: number;
  onReinitialiser: () => void;
}

export function TiroirFiltresCatalogueMobile({
  categories,
  categorieId,
  setCategorieId,
  communes,
  commune,
  setCommune,
  etats,
  etatFiltre,
  setEtatFiltre,
  prixMin,
  setPrixMin,
  prixMax,
  setPrixMax,
  tri,
  setTri,
  nbActifs,
  totalResultats,
  onReinitialiser,
}: Props) {
  return (
    <Drawer.Root>
      <Drawer.Trigger asChild>
        <button
          type="button"
          className={`sm:hidden inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold shrink-0 transition cursor-pointer ${
            nbActifs > 0
              ? "bg-[#047857]/20 border-[#059669] text-[var(--djassa-primary)]"
              : "bg-[var(--djassa-bg)] border-[var(--djassa-border)] text-[var(--djassa-text)]"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--djassa-primary)]" />
          <span>Filtres</span>
          {nbActifs > 0 && (
            <span className="bg-[#047857] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {nbActifs}
            </span>
          )}
        </button>
      </Drawer.Trigger>

      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-50" />
        <Drawer.Content className="bg-[var(--djassa-surface)] text-[var(--djassa-text)] flex flex-col rounded-t-2xl max-h-[88vh] fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--djassa-border)]">
          <div className="mx-auto w-12 h-1.5 shrink-0 rounded-full bg-gray-400/50 my-3" />

          <div className="px-4 pb-3 border-b border-[var(--djassa-border)] flex items-center justify-between">
            <Drawer.Title className="font-bold text-base">
              Filtrer le catalogue
            </Drawer.Title>
            <Drawer.Close asChild>
              <button
                type="button"
                aria-label="Fermer les filtres"
                className="p-1.5 rounded-lg text-[var(--djassa-muted)] hover:bg-[var(--djassa-bg)]"
              >
                <X className="w-4 h-4" />
              </button>
            </Drawer.Close>
          </div>

          <div className="p-4 overflow-y-auto space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold uppercase text-[var(--djassa-muted)] mb-1.5">
                Rayon / Catégorie
              </label>
              <select
                value={categorieId}
                onChange={(e) =>
                  setCategorieId(e.target.value === "Toutes" ? "Toutes" : Number(e.target.value))
                }
                style={{ fontSize: "16px" }}
                className="w-full border border-[var(--djassa-border)] rounded-xl px-3 py-2.5 bg-[var(--djassa-bg)] text-[var(--djassa-text)]"
              >
                <option value="Toutes">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nom}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[var(--djassa-muted)] mb-1.5">
                Commune d&apos;Abidjan
              </label>
              <select
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                style={{ fontSize: "16px" }}
                className="w-full border border-[var(--djassa-border)] rounded-xl px-3 py-2.5 bg-[var(--djassa-bg)] text-[var(--djassa-text)]"
              >
                <option value="Toutes">Toutes les communes</option>
                {communes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[var(--djassa-muted)] mb-1.5">
                État de l&apos;article
              </label>
              <select
                value={etatFiltre}
                onChange={(e) => setEtatFiltre(e.target.value)}
                style={{ fontSize: "16px" }}
                className="w-full border border-[var(--djassa-border)] rounded-xl px-3 py-2.5 bg-[var(--djassa-bg)] text-[var(--djassa-text)]"
              >
                <option value="Tous">Tous les états</option>
                {etats.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[var(--djassa-muted)] mb-1.5">
                Budget (FCFA)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={prixMin}
                  onChange={(e) => setPrixMin(e.target.value)}
                  placeholder="Prix min"
                  style={{ fontSize: "16px" }}
                  className="w-full bg-[var(--djassa-bg)] text-[var(--djassa-text)] border border-[var(--djassa-border)] rounded-xl px-3 py-2.5"
                />
                <span className="text-[var(--djassa-muted)]">—</span>
                <input
                  type="number"
                  min={0}
                  value={prixMax}
                  onChange={(e) => setPrixMax(e.target.value)}
                  placeholder="Prix max"
                  style={{ fontSize: "16px" }}
                  className="w-full bg-[var(--djassa-bg)] text-[var(--djassa-text)] border border-[var(--djassa-border)] rounded-xl px-3 py-2.5"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[var(--djassa-muted)] mb-1.5">
                Trier les annonces
              </label>
              <select
                value={tri}
                onChange={(e) => setTri(e.target.value as "recentes" | "prix_asc" | "prix_desc")}
                style={{ fontSize: "16px" }}
                className="w-full border border-[var(--djassa-border)] rounded-xl px-3 py-2.5 bg-[var(--djassa-bg)] text-[var(--djassa-text)]"
              >
                <option value="recentes">Plus récentes</option>
                <option value="prix_asc">Prix croissant</option>
                <option value="prix_desc">Prix décroissant</option>
              </select>
            </div>
          </div>

          <div className="p-4 border-t border-[var(--djassa-border)] flex items-center gap-2.5 bg-[var(--djassa-bg)]">
            {nbActifs > 0 && (
              <button
                type="button"
                onClick={onReinitialiser}
                className="px-3.5 py-2.5 rounded-xl border border-[var(--djassa-border)] text-xs font-bold text-[var(--djassa-text)]"
              >
                Effacer
              </button>
            )}
            <Drawer.Close asChild>
              <button
                type="button"
                className="flex-1 bg-[#047857] hover:bg-[#059669] text-white font-bold text-sm py-2.5 rounded-xl"
              >
                Voir {totalResultats} annonce{totalResultats > 1 ? "s" : ""}
              </button>
            </Drawer.Close>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}