import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Politique de confidentialité et Cookies — DJASSA Abidjan",
  description:
    "Protection des données personnelles et gestion des cookies sur DJASSA Abidjan conformément à la Loi n° 2013-450 du 19 juin 2013 (ARTCI Côte d'Ivoire).",
};

export default function ConfidentialiteDjassaPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 text-[#F8FAFC]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#34D399]">
          Protection des données &amp; Cookies · Côte d&apos;Ivoire
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-[#F8FAFC] mt-1">
          Politique de confidentialité
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8] mt-1.5">
          Dernière mise à jour : Décembre 2026 — Établie conformément à la{" "}
          <strong className="text-[#F8FAFC]">Loi n° 2013-450 du 19 juin 2013</strong>{" "}
          relative à la protection des données à caractère personnel en
          République de Côte d&apos;Ivoire (sous le contrôle de l&apos;
          <strong className="text-[#F8FAFC]">ARTCI</strong>).
        </p>
      </div>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          1. Responsable du traitement
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Le responsable du traitement des données collectées sur le marché en
          ligne <strong className="text-[#F8FAFC]">DJASSA Abidjan</strong> est
          l&apos;administration de DJASSA (basée à Abidjan, République de Côte
          d&apos;Ivoire). Pour toute question relative à vos données
          personnelles, vous pouvez nous contacter via la page{" "}
          <Link
            href="/contact"
            className="text-[#34D399] font-semibold hover:underline"
          >
            Contact
          </Link>
          .
        </p>
      </section>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          2. Données collectées et finalités (Art. 14 &amp; 28 de la Loi n° 2013-450)
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          DJASSA collecte uniquement les données strictement nécessaires à la
          publication d&apos;annonces et à la mise en relation directe entre
          vendeurs et acheteurs :
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#CBD5E1]">
          <li>
            <strong className="text-[#F8FAFC]">Données d&apos;identification :</strong>{" "}
            nom ou nom de boutique, adresse e-mail, numéro de téléphone / WhatsApp
            et commune d&apos;Abidjan (Treichville, Cocody, Yopougon, Marcory, etc.).
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Données d&apos;annonces :</strong>{" "}
            titres, prix en FCFA, descriptions, photos et vidéos des articles
            proposés à la vente, ainsi que vos favoris enregistrés.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Base légale :</strong> votre
            consentement libre, spécifique et éclairé lors de votre inscription
            et de la mise en ligne d&apos;une annonce, ainsi que la prévention
            des fraudes et des arnaques.
          </li>
        </ul>
      </section>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          3. Sécurité, hébergement et durée de conservation
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          <strong className="text-[#F8FAFC]">
            DJASSA ne vend, ne loue ni ne cède jamais vos données personnelles
          </strong>{" "}
          à des tiers commerciaux. Vos données sont hébergées sur des
          infrastructures sécurisées (chiffrement TLS, contrôle d&apos;accès RLS
          et authentification renforcée) offrant un niveau de protection conforme
          aux articles 26 et 40 de la Loi n° 2013-450.
        </p>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Vos annonces et informations de profil sont conservées tant que votre
          compte reste actif et sont supprimées dès la clôture de votre compte
          (à l&apos;exception des journaux techniques de sécurité conservés 12
          mois conformément aux obligations légales).
        </p>
      </section>

      <section
        id="cookies"
        className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5"
      >
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          4. Politique relative aux cookies et traceurs
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Conformément aux dispositions de la Loi n° 2013-450 et aux
          recommandations de l&apos;ARTCI, DJASSA utilise deux catégories de
          traceurs :
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#CBD5E1]">
          <li>
            <strong className="text-[#F8FAFC]">
              Traceurs strictement nécessaires (exemptés de consentement) :
            </strong>{" "}
            maintien de votre session authentifiée (Supabase Auth), cache hors-ligne
            de l&apos;application PWA (Service Worker), sauvegarde de vos
            favoris locaux et mémorisation de votre choix cookies.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              Mesure d&apos;audience technique :
            </strong>{" "}
            statistiques anonymisées visant à améliorer la vitesse de chargement
            sur les réseaux mobiles en Côte d&apos;Ivoire. Vous pouvez accepter ou
            refuser ces traceurs via le bandeau de gestion des cookies.
          </li>
        </ul>
      </section>

      <section className="bg-[#111827] rounded-2xl border border-[#1F2937] p-5 sm:p-7 space-y-2.5">
        <h2 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
          5. Vos droits et recours auprès de l&apos;ARTCI (Art. 28 à 31)
        </h2>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Vous disposez d&apos;un droit d&apos;accès, de rectification,
          d&apos;opposition et de suppression de l&apos;ensemble de vos données.
          Vous pouvez modifier vos informations ou supprimer définitivement
          votre compte et vos annonces depuis{" "}
          <Link
            href="/mon-compte"
            className="text-[#34D399] font-semibold hover:underline"
          >
            Mon compte
          </Link>{" "}
          ou via{" "}
          <Link
            href="/contact"
            className="text-[#34D399] font-semibold hover:underline"
          >
            Contact
          </Link>
          .
        </p>
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          En cas de réclamation non résolue, vous avez également le droit de
          saisir l&apos;
          <strong className="text-[#F8FAFC]">
            Autorité de Régulation des Télécommunications/TIC de Côte d&apos;Ivoire (ARTCI)
          </strong>{" "}
          à Abidjan.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm font-semibold pt-2">
        <Link href="/" className="text-[#34D399] hover:underline">
          ← Retour à l&apos;accueil DJASSA
        </Link>
        <Link href="/cgu" className="text-[#34D399] hover:underline">
          Conditions Générales d&apos;Utilisation (CGU) →
        </Link>
      </div>
    </div>
  );
}