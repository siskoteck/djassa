# DJASSA Abidjan — Petites annonces locales et bonnes affaires en Côte d'Ivoire

**Production :** [https://vercel.app](https://vercel.app)  
**Éditeur :** Siskoteck — Treichville, Abidjan, Côte d'Ivoire  
**Contact :** `cv2tcv2t@gmail.com`

---

## Présentation du projet

**DJASSA Abidjan** est une plateforme locale d'achat et de vente entre particuliers et commerçants sur les **13 communes du district d'Abidjan** (téléphones, électronique, électroménager, véhicules, mode, maison, etc.), avec contact direct sur WhatsApp et remise en main propre.

### Fonctionnalités principales
* **Catalogue & Recherche rapide** : filtrage par catégorie, commune d'Abidjan, prix et mots-clés avec états vides orientés action.
* **Publication rapide sur mobile (`/publier`)** : compression automatique des photos en **WebP (`1080px`)** et envoi parallèle multi-images pour publier en quelques secondes même sur réseau mobile 3G/4G.
* **Partage social avec filigrane** : génération automatique d'un filigrane discret **DJASSA ABIDJAN** sur la photo principale lors du partage vers WhatsApp ou Facebook.
* **Espace vendeur & Rétention (`/mon-compte` & `/admin`)** : gestion des annonces, renouvellement en 1 clic et relance WhatsApp des vendeurs inactifs depuis l'administration.
* **PWA haute vitesse (`sw.js` + `PwaManagerDjassa`)** : mise en cache intelligente des images Supabase Storage (`Stale-While-Revalidate`), bascule rapide en cas de réseau lent et mise à jour automatique à chaque déploiement.

---

## Sécurité & Conformité Côte d'Ivoire

* **Authentification forte 2FA (`AAL2`)** : double authentification Google Authenticator exigée côté serveur sur `/admin` et sur l'API de réinitialisation de mot de passe.
* **Protection des routes & En-têtes stricts (`proxy.ts`)** : limitation de débit (`rate-limiting`) sur `/api/admin`, `/api/ia`, `/auth/register` et `/publier`, complétée par des en-têtes `Content-Security-Policy`, `HSTS`, `X-Frame-Options` et `nosniff`.
* **Conformité juridique CI** : mentions légales, CGU, règles de prévention anti-arnaque (Wave, Orange Money, MTN MoMo), politique de confidentialité conforme à la **Loi n° 2013-450 (ARTCI)**, à la **Loi n° 2013-546** et à la **Loi n° 2013-541**, ainsi que bandeau de consentement cookies.

---

## Stack technique

* **Framework :** Next.js (App Router) & React
* **Langage & Styles :** TypeScript, Tailwind CSS
* **Base de données, Auth & Stockage :** Supabase (PostgreSQL, MFA TOTP `AAL2`, Row-Level Security, Storage WebP)
* **Hébergement :** Vercel

---

## Lancement en local

```bash
npm install
npm run dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000).

### Variables d'environnement requises (`.env.local`)
* `NEXT_PUBLIC_SUPABASE_URL`
* `NEXT_PUBLIC_SUPABASE_ANON_KEY`
* `SUPABASE_SERVICE_ROLE_KEY` (uniquement côté serveur pour les opérations d'administration sécurisées)