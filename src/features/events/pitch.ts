/**
 * « Pitch ton projet : Grand prix », édition 2026. Uniquement des faits publiés :
 * lancement et candidatures — ACP, 12 octobre 2026 ; palmarès — pitchtonprojet.com ;
 * finale et lauréate — RTNC, 12 décembre 2026.
 */
export const PITCH_PATH = "/evenements/pitch-ton-projet";

export const WINNER = { file: "matondo", name: "Noellie Matondo Kuanzambi", province: "Kongo-Central" } as const;

/** Les cinq autres finalistes. */
export const FINALISTS = [
  { file: "tolini", name: "Pitie Tolini Lilanga", province: "Kinshasa" },
  { file: "mudiantu", name: "Patient Mudiantu Nsanga", province: "Haut-Katanga" },
  { file: "lyeke", name: "Kesia Lyeke Mbuli", province: "Kinshasa" },
  { file: "mbembe", name: "Guillaume Mbembe Bakange", province: "Mai-Ndombe" },
  { file: "katala", name: "Giscard Katala Mulumba", province: "Kasaï-Central" },
] as const;

/** Les étapes, dans l'ordre. */
export const STEPS = [
  { key: "launch", icon: "rocket" },
  { key: "applications", icon: "pen" },
  { key: "semifinal", icon: "people" },
  { key: "final", icon: "check" },
] as const;

/** Le palmarès : 200 projets. Montants de la liste officielle, en francs congolais. */
export const PRIZES = [
  { key: "grand", winners: 1 },
  { key: "finalists", winners: 5 },
  { key: "second", winners: 18, amount: 6_750_000 },
  { key: "third", winners: 22, amount: 5_625_000 },
  { key: "fourth", winners: 40, amount: 4_500_000 },
  { key: "fifth", winners: 114, amount: 2_250_000 },
] as const;

export const SOURCES = [
  {
    key: "winner",
    url: "https://rtnc.cd/entrepreneuriat-en-rdc-noellie-matondo-kuanzambi-remporte-le-grand-prix-pitch-ton-projet/",
  },
  {
    key: "final",
    url: "https://rtnc.cd/kinshasa-le-chef-de-letat-rehausse-de-sa-presence-la-grande-finale-du-grand-prix-pitch-ton-projet/",
  },
  { key: "list", url: "https://www.pitchtonprojet.com/liste-des-gagnants-2026.pdf" },
  {
    key: "launch",
    url: "https://acp.cd/business/rdc-lancement-dune-competition-pour-elargir-lacces-des-jeunes-entrepreneurs-aux-financements/",
  },
] as const;
