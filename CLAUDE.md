@AGENTS.md

# Diaspora ID — web

Front-end de Diaspora Connect (Next.js 16, React 19, Tailwind 4, next-intl). Le back-end est le dépôt
voisin `../diaspora-id-backend`, dont le `README.md` est la **spécification** : récits `FE-XX` (front)
et `BE-XX` (contrat d'API). Le relire plutôt que de supposer.

Maquette et charte : `~/Téléchargements/maquette-diaspora-connect.html`, `Declinaison Diaspora connect.pdf`.

**Logo** : la référence est `public/brand/` (SVG fournis par le client : logo rond, logo transparent,
emblème). `BrandMark` reprend les tracés de `diaspora-embleme.svg`. Or du logo et du thème : `#c4822b`.

## Avancement

Épique A — socle : **FE-A01** (GitHub `diaspora-connect` ; **chaque push sur `main` publie la démo** sur Vercel, https://diaspora-connect-omega.vercel.app), **A02** (thème dans
`globals.css`, composants `components/ui`), **A03**, **A04** (fr par défaut sans préfixe, `/en`), **A05**
(`lib/seo` : `pageMetadata` pour chaque page, sitemap, robots, JSON-LD, aperçus de partage `public/og/*.jpg` par `scripts/generate-share-images.mjs`), **A07**
(manifeste, `public/sw.js`, invitation à installer) et **A08** livrés.

**FE-A06** (mesure d'audience) livré : Umami auto-hébergé (pile du back-end, `stats.<domaine>`), sans cookie. Script chargé seulement si `NEXT_PUBLIC_UMAMI_*` est défini ; pages privées et paramètres d'URL jamais envoyés. Événements : `src/features/analytics/track.ts` — le parcours d'inscription (FE-C) doit appeler `track(EVENTS.signupComplete)`.

**Épique B (site vitrine)** : accueil (FE-B01), À propos (B02), Écosystème présenté comme un vote (B03, B04), Diaspora ID (B05), Contact (B06), pages légales (B07), page Événements. **FE-B08** (bandeau cookies) : sans objet tant qu'aucun cookie non nécessaire n'est déposé (session, XSRF, langue seulement ; Umami sans cookie) — à rouvrir si un outil tiers arrive.
Accueil enrichi d'après mentionlab.io (montrer le produit plutôt que le décrire) : section « Vos données » (`trust.tsx`, démo manipulable de l'écran d'autorisation FE-E01/E02 dans `consent-demo.tsx`), section « Services partenaires » (`partners.tsx`, requête et réponse `/userinfo` réelles), bande de points en tête du pied de page (`dot-band.tsx`). Ces textes ne promettent que ce que le back-end fait : les modifier avec `docs/INTEGRATION-OIDC.md` sous les yeux.
Textes légaux : `Legal` dans les messages ; les informations à fournir par le client sont écrites `[[ainsi]]` et s'affichent en champs à compléter. Date de version : `LEGAL_UPDATED`.
Événement Pitch ton projet 2026 : `/evenements/pitch-ton-projet`, faits et sources dans `src/features/events/pitch.ts` (aucune photo de la cérémonie : seules des captures télé existent, à demander au ministère).
Téléphone d'abord : l'accueil n'y montre que l'essentiel (`max-lg:hidden` sur chiffres, partenaires, vision), les longues listes glissent (`swipe`), le globe suit le texte et retombe sur `globe-full-*.webp` sans WebGL.
À obtenir du client : photos de la cérémonie et portraits en haute qualité, projet de la lauréate (piste non confirmée, donc non publiée : Norcia Juice, Mbanza-Ngungu), informations légales `[[ainsi]]`.
À faire valider par le client : noms de services identiques partout (le questionnaire dit encore Housing, Business, Marketplace : à changer dans le back-end), piliers (À propos), trois services en tête du vote, noms des services en français, source et droits du nouveau portrait de la ministre (crédit retiré en attendant), droits des photos de la charte et des finalistes.
**Épique C (inscription)** : `/inscription` (deux étapes, FE-C01/C02), `/inscription/verification` (C03), `/verification-email?token=` (C04, chemin imposé par le lien du back-end), `/bienvenue` (C05). Appels par le relais same-origin `/api` → `DIASPORA_API_URL` (`src/lib/api/client.ts`, jeton CSRF relu dans `XSRF-TOKEN`). Ce client convertit camelCase ↔ snake_case ; tout appel passe par lui.
**Épique D (connexion)** : `/connexion` (D01, D03 — message générique imposé par le back-end, délai de verrouillage lu dans `Retry-After`), `/mot-de-passe-oublie` et `/reinitialisation?token=` (D02, chemin imposé par le lien du back-end). Redirection après connexion : `?suivant=` limité aux chemins internes (`safeNext`).
Identité RDC : drapeau officiel (`src/components/brand/drc-flag.tsx`, bleu #007fff, jaune #f7d618, rouge #ce1021) en bande au-dessus de l'en-tête, dans le pied de page, la section du ministère et le panneau d'authentification.
**Épiques F, G, O** (`src/features/member/`) : `/espace` (F01), `/espace/profil` (F02, F03), `/espace/carte` (F04), `/espace/questionnaire` (O01, O02), `/verification-carte#<jeton>` (G01, publique). La carte est dessinée sur canvas (`card-drawing.ts`) : l'aperçu, le PNG et le PDF sont la même image. Langage visuel de l'espace : le losange du velours du Kasaï (`components/ui/icons.tsx` : pictogrammes par code du back-end, `weave.tsx` : complétude, `province-map.tsx` : les 26 provinces) et le voyage (`trip.tsx` : hublot, route, billet). Chaque mouvement répond à un geste ; animations dans `globals.css`. Menu du site : `nav-items.ts` (Accueil en premier ; Contact au pied de page et dans le menu mobile). Partie 1 livrée et en ligne depuis le 2026-12-12. Restent F06, F07, F09, F10 et l'écran d'autorisation (E01, E02).
Point ouvert : une adresse inconnue au premier niveau (`/xyz`) affiche la page 404 mais répond 200 (rendu en flux ; `dynamicParams` est incompatible avec Cache Components).

## Règles

- Chaque page exporte `generateMetadata` via `pageMetadata` : sans lui, pas d'URL canonique ni d'aperçu.
- Aucune chaîne en dur dans un composant : `src/messages/{fr,en}.json`.
- Aucune couleur en dur : tokens de `globals.css` ; `lib/seo/brand-colors.ts` seulement pour `ImageResponse`.
- Le service worker ne met **jamais** en cache un espace privé (`PRIVATE_PREFIXES` dans `public/sw.js`,
  `PRIVATE_PATHS` dans `lib/seo/site.ts`) : une nouvelle zone authentifiée s'ajoute aux deux listes.
- Cache Components est actif : pas d'horloge ni d'aléa en plein rendu (`"use cache"` + `cacheLife`).

## Commandes

```bash
npm run dev     # développement
npm run check   # typage + lint + formatage
npx next build  # compilation de production (NEXT_PUBLIC_SITE_URL pour les URL absolues)
```
