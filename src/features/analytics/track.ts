/**
 * Événements clés de FE-A06. Les noms sont le contrat avec le tableau de bord Umami :
 * ne pas les renommer sans prévenir la direction.
 */
export const EVENTS = {
  /** Clic sur un appel « Créer mon Diaspora ID » ; data-umami-event-source dit lequel. */
  signupStart: "inscription-demarree",
  /** À appeler par le parcours d'inscription (FE-C) une fois le compte créé. */
  signupComplete: "inscription-terminee",
  /** Ouverture de la fiche d'un module de l'écosystème. */
  moduleOpen: "module-ouvert",
} as const;

type Umami = { track: (event: string, data?: Record<string, string>) => void };

/** Envoie un événement si Umami est chargé ; sinon, ne fait rien. */
export function track(event: (typeof EVENTS)[keyof typeof EVENTS], data?: Record<string, string>) {
  (window as unknown as { umami?: Umami }).umami?.track(event, data);
}

/** Attributs à poser sur un lien d'inscription : Umami suit le clic sans code. */
export function signupStartAttributes(source: string) {
  return { "data-umami-event": EVENTS.signupStart, "data-umami-event-source": source };
}
