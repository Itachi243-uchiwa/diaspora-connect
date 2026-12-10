/**
 * Page demandée avant la connexion (?suivant=…). Seul un chemin interne est suivi : jamais une
 * autre origine (« //exemple.com », « https:… »), pour ne pas offrir de redirection ouverte.
 */
export function safeNext(value: string | null, fallback = "/espace"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
