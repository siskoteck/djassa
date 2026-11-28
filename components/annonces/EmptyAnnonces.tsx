import Link from "next/link";
import { PlusCircle, Sparkles } from "lucide-react";

export function EmptyAnnonces() {
  return (
    <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center max-w-xl mx-auto shadow-xs space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
        <Sparkles className="w-7 h-7" />
      </div>
      <h3 className="text-xl font-black text-gray-900">
        Soyez le premier vendeur dans cette catégorie à Abidjan !
      </h3>
      <p className="text-sm text-gray-600 leading-relaxed">
        Aucune annonce ne correspond encore à ce filtre. Publiez votre article gratuitement en 1 minute et recevez des messages WhatsApp d&apos;acheteurs près de chez vous.
      </p>
      <div className="pt-2">
        <Link
          href="/publier"
          className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl transition shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Publier une annonce gratuite</span>
        </Link>
      </div>
    </div>
  );
}