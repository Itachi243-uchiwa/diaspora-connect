/** Contrat de /v1/members/me/* (BE-F01, F02, F06, G01, O02), déjà converti en camelCase. */
export const PROFILE_ITEMS = [
  "ACCOUNT",
  "RESIDENCE",
  "PHOTO",
  "MOTIVATIONS",
  "SECTOR",
  "HEADLINE",
  "BIO",
  "CITY",
  "LANGUAGES",
  "PHONE",
] as const;
export type ProfileItem = (typeof PROFILE_ITEMS)[number];

export type Profile = {
  profileVersion: number;
  identity: {
    dcjId: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    countryCode: string;
    city?: string;
    locale: "fr" | "en";
    memberSince: string;
  };
  presentation: { headline?: string; bio?: string; languages: string[] };
  photoRevision?: string;
  completeness: {
    score: number;
    missing: ProfileItem[];
    items: { item: ProfileItem; weight: number; done: boolean }[];
  };
};

export type Card = {
  dcjId: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  memberSince: string;
  photoRevision?: string;
  qrUrl: string;
  qrExpiresAt: string;
};

export type Question = {
  code: string;
  position: number;
  type: "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "RANKING";
  label: string;
  required: boolean;
  minChoices: number;
  maxChoices: number;
  displayCondition?: { question: string; anyOf: string[] };
  options: { code: string; label: string }[];
};

export type Answer = { question: string; options: string[]; skipped: boolean };
export type Progress = { completed: boolean; nextQuestion?: string; answers: Answer[] };

/** Où compléter chaque élément manquant. */
export function itemHref(item: ProfileItem) {
  if (item === "MOTIVATIONS" || item === "SECTOR") return "/espace/questionnaire" as const;
  return "/espace/profil" as const;
}

/** La révision change avec la photo : le navigateur ne montre jamais l'ancienne. */
export const photoUrl = (size: "small" | "medium" | "large", revision: string) =>
  `/api/v1/members/me/photo/${size}?v=${revision}`;
