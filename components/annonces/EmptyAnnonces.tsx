import Link from "next/link";
import { PlusCircle, Sparkles, ShieldCheck, MessageCircle, Users } from "lucide-react";

export function EmptyAnnonces({
  totalAnnoncesSite = 0,
  onReset,
}: {
  totalAnnoncesSite?: number;
  onReset?: () => void;
}) {
  return (
    <div className="bg-white rounded-3xl border border-gray-200 p-7 sm:p-10 text-center max-w-2xl mx-auto shadow-xs space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
        <Sparkles className="w-7 h-7" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-black text-gray-900">
          Soyez le premier vendeur sur ce créneau à Abidjan !
        </h3>
        <p className="text-sm text-gray-600 leading-relaxed max-w-lg mx-auto">
          Aucun article ne correspond exactement à ce filtre pour le moment. Publiez votre annonce gratuitement en 60 secondes et recevez les messages WhatsApp des acheteurs de votre quartier.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-gray-700 bg-gray-50 border border-gray-200/80 rounded-2xl px-4 py-3">
        <span className="inline-flex items-center gap-1.5 text-emerald-700">
          <Users className="w-4 h-4" />
          <span>{totalAnnoncesSite > 0 ? `${totalAnnoncesSite} annonces actives` : "13 communes d'Abidjan couvertes"}</span>
        </span>
        <span className="text-gray-300">•</span>
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle className="w-4 h-4 text-green-600" />
          <span>Contact WhatsApp sans commission</span>
        </span>
        <span className="text-gray-300">•</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span>Publication 100 % gratuite</span>
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
        <Link
          href="/publier"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl transition shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Publier une annonce gratuitement</span>
        </Link>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="w-full sm:w-auto inline-flex items-center justify-center border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-sm px-5 py-3.5 rounded-2xl transition"
          >
            Voir toutes les annonces
          </button>
        )}
      </div>
    </div>
  );
}