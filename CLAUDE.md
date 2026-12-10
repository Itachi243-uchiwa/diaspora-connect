@AGENTS.md

# Diaspora ID — web

Front-end de Diaspora Connect (Next.js 16, React 19, Tailwind 4, next-intl). Le back-end est le dépôt
voisin `../diaspora-id-backend`, dont le `README.md` est la **spécification** : récits `FE-XX` (front)
et `BE-XX` (contrat d'API). Le relire plutôt que de supposer.

Maquette et charte : `~/Téléchargements/maquette-diaspora-connect.html`, `Declinaison Diaspora connect.pdf`.

**Logo** : la référence est `public/brand/` (SVG fournis par le client : logo rond, logo transparent,
emblème). `BrandMark` reprend les tracés de `diaspora-embleme.svg`. Or du logo `#c4822b`, différent de
l'or du thème `#c79a47` (maquette) — choix en attente côté client.

## Avancement

Épique A — socle : **FE-A01** (sans Vercel : dépôt local, rien de poussé), **A02** (thème dans
`globals.css`, composants `components/ui`), **A03**, **A04** (fr par défaut sans préfixe, `/en`), **A05**
(`lib/seo` : `pageMetadata` pour chaque page, sitemap, robots, JSON-LD, `/og/<langue>.png`), **A07**
(manifeste, `public/sw.js`, invitation à installer) et **A08** livrés.

**FE-A06** (mesure d'audience) attend le choix de l'outil par le client.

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
