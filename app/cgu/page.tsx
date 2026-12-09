import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation (CGU) — DJASSA Abidjan",
  description:
    "Conditions Générales d'Utilisation de DJASSA Abidjan conformément à la législation ivoirienne sur le commerce électronique et la protection des données.",
};

export default function CguDjassaPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 text-[#F8FAFC]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#34D399]">
          Cadre légal · République de Côte d&apos;Ivoire
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-[#F8FAFC] mt-1">
          Conditions Générales d&apos;Utilisation (CGU)
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8] mt-1.5">
          Dernière mise à jour : Décembre 2026 — Régies par le droit ivoirien,
          notamment la{" "}
          <strong className="text-[#F8FAFC]">Loi n° 2013-546 du 30 juillet 2013</strong>{" "}
          relative aux transactions électroniques et la{" "}
          <strong className="text-[#F8FAFC]">Loi n° 2013-451 du 19 juin 2013</strong>{" "}
          relative à la lutte contre la cybercriminalité.
        </p>
      </div>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          1. Objet et statut d&apos;hébergeur technique (Loi n° 2013-546)
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          <strong className="text-[#F8FAFC]">DJASSA Abidjan</strong> est une
          plateforme de petites annonces en ligne mettant en relation des
          vendeurs et acheteurs à Abidjan et en Côte d&apos;Ivoire. Conformément
          à la Loi n° 2013-546 relative aux transactions électroniques, DJASSA
          agit exclusivement en qualité d&apos;hébergeur technique et
          d&apos;intermédiaire de mise en relation gratuite, sans commission ni
          intervention dans les paiements entre utilisateurs.
        </p>
      </section>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          2. Publication d&apos;annonces et prévention de la cybercriminalité (Loi n° 2013-451)
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Le vendeur garantit être légitimement propriétaire des articles
          proposés et publier des informations exactes accompagnées de photos
          réelles. Conformément à la Loi n° 2013-451 relative à la lutte contre
          la cybercriminalité, sont strictement interdits :
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#CBD5E1]">
          <li>
            Les produits contrefaits, volés, illicites ou soumis à autorisation
            spéciale en Côte d&apos;Ivoire (armes, stupéfiants, médicaments).
          </li>
          <li>
            Toute usurpation d&apos;identité, fausse annonce, escroquerie ou
            tentative d&apos;hameçonnage envers les utilisateurs.
          </li>
        </ul>
      </section>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          3. Sécurité des transactions et responsabilités
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Les acheteurs et vendeurs conviennent directement du lieu de remise en
          main propre et du règlement. DJASSA rappelle de{" "}
          <strong className="text-[#F8FAFC]">
            ne jamais envoyer d&apos;avance financière (Wave, Orange Money, MTN
            MoMo, virement) avant d&apos;avoir vu et contrôlé l&apos;article en
            personne
          </strong>{" "}
          dans un lieu public sécurisé.
        </p>
      </section>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          4. Données personnelles, cookies et droit applicable
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Le traitement des données personnelles et la gestion des cookies sur
          DJASSA sont conformes à la{" "}
          <strong className="text-[#F8FAFC]">Loi n° 2013-450 du 19 juin 2013</strong>{" "}
          (ARTCI) et détaillés dans notre{" "}
          <Link
            href="/confidentialite"
            className="text-[#34D399] font-semibold hover:underline"
          >
            Politique de confidentialité
          </Link>
          . Les présentes CGU sont soumises au droit de la{" "}
          <strong className="text-[#F8FAFC]">République de Côte d&apos;Ivoire</strong>{" "}
          et tout litige relève de la compétence des juridictions d&apos;Abidjan.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm font-semibold pt-2">
        <Link href="/confidentialite" className="text-[#34D399] hover:underline">
          ← Politique de confidentialité &amp; Cookies
        </Link>
        <Link href="/contact" className="text-[#34D399] hover:underline">
          Contacter l&apos;équipe DJASSA →
        </Link>
      </div>
    </div>
  );
}