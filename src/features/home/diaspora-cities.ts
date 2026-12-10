/**
 * Grandes villes de la diaspora congolaise : origine des fils d'or du globe, et choix proposés
 * dans la phrase du hero. Le code pays pré-remplit le pays de résidence à l'inscription.
 */
export const DIASPORA_CITIES = [
  { id: "brussels", timeZone: "Europe/Brussels", country: "BE", lat: 50.85, lon: 4.35 },
  { id: "paris", timeZone: "Europe/Paris", country: "FR", lat: 48.86, lon: 2.35 },
  { id: "london", timeZone: "Europe/London", country: "GB", lat: 51.51, lon: -0.13 },
  { id: "montreal", timeZone: "America/Toronto", country: "CA", lat: 45.5, lon: -73.57 },
  { id: "washington", timeZone: "America/New_York", country: "US", lat: 38.9, lon: -77.04 },
  { id: "johannesburg", timeZone: "Africa/Johannesburg", country: "ZA", lat: -26.2, lon: 28.05 },
  { id: "dubai", timeZone: "Asia/Dubai", country: "AE", lat: 25.2, lon: 55.27 },
] as const;

export type CityId = (typeof DIASPORA_CITIES)[number]["id"];

/** Les intentions du hero et des parcours, dans le même ordre. */
export const INTENTS = ["return", "business", "job", "invest", "study", "project"] as const;
export type Intent = (typeof INTENTS)[number];
