import Link from "next/link";
import { PackageOpen, RotateCcw, PlusCircle, CheckCircle2, MessageCircle, MapPin } from "lucide-react";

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
    <div className="w-full rounded-2xl border border-[#1F2937] bg-[#111827] px-5 py-10 text-center text-[#F8FAFC]">
      <div className="w-12 h-12 rounded-2xl bg-[#047857]/20 border border-[#059669]/40 text-[#34D399] flex items-center justify-center mx-auto mb-4">
        <PackageOpen className="w-6 h-6 stroke-[1.75]" />
      </div>

      <h3 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
        {titre}
      </h3>

      <p className="mt-2 text-xs sm:text-sm text-[#94A3B8] max-w-md mx-auto leading-relaxed">
        {sousTitre}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onReinitialiser && (
          <button
            type="button"
            onClick={onReinitialiser}
            className="inline-flex items-center justify-center gap-1.5 bg-[#0F172A] border border-[#1F2937] hover:border-[#059669] text-[#F8FAFC] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#34D399]" />
            <span>Réinitialiser les filtres</span>
          </button>
        )}

        {afficherBoutonPublier && (
          <Link
            href="/publier"
            className="inline-flex items-center justify-center gap-1.5 bg-[#047857] hover:bg-[#059669] text-[#F8FAFC] font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition"
          >
            <PlusCircle className="w-4 h-4 stroke-[1.75]" />
            <span>Déposer une annonce</span>
          </Link>
        )}
      </div>

      {afficherExemples && (
        <div className="mt-8 pt-6 border-t border-[#1F2937]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-3">
            Communes actives à Abidjan
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {["Treichville", "Cocody", "Yopougon", "Marcory", "Plateau"].map((commune) => (
              <Link
                key={commune}
                href={`/annonces?commune=${encodeURIComponent(commune)}`}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] border border-[#1F2937] hover:border-[#059669] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition"
              >
                <MapPin className="w-3.5 h-3.5 text-[#34D399]" />
                <span>{commune}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-medium text-[#94A3B8]">
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> Gratuit
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="w-3.5 h-3.5 text-[#34D399]" /> WhatsApp direct
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-[#34D399]" /> District d&apos;Abidjan
        </span>
      </div>
    </div>
  );
}