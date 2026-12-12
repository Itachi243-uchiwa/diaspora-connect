/**
 * Page demandée avant la connexion (?suivant=…). Seul un chemin du site est suivi, jamais une
 * autre origine : pas de redirection ouverte.
 *
 * La valeur est résolue par le parseur d'URL du navigateur, celui-là même qui suivra la
 * redirection : « /\t/exemple.com » ou « /\exemple.com », qu'une comparaison de chaînes laisserait
 * passer, sont ramenés à leur vraie origine et refusés.
 */
export function safeNext(value: string | null, fallback = "/espace"): string {
  if (!value || !value.startsWith("/") || /[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    // L'adresse complète, déjà vérifiée : « /.//exemple.com » se réduit au chemin « //exemple.com »,
    // qui, rendu seul, serait relu comme une autre origine.
    return url.href;
  } catch {
    return fallback;
  }
}
