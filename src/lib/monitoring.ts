/**
 * Signalement des erreurs côté client (FE-A08). Point d'entrée unique : le jour où un
 * outil de suivi est retenu (voir BE-M01 côté back-end), seul ce fichier change.
 * Ne jamais y faire passer de donnée personnelle.
 */
export function reportError(error: Error & { digest?: string }) {
  console.error("[diaspora-id-web]", error.digest ?? error.name, error.message);
}
