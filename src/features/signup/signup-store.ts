/**
 * Ce que le parcours d'inscription garde entre ses écrans, dans l'onglet seulement
 * (sessionStorage) : le brouillon du formulaire, jamais le mot de passe, et l'adresse à confirmer.
 */
export type SignupDraft = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  countryCode: string;
  city: string;
  intention: string;
};

const DRAFT = "dc-signup-draft";
const PENDING = "dc-signup-email";
const INTENTION = "dc-intention";

function read<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export const signupStore = {
  draft: () => read<SignupDraft>(DRAFT),
  saveDraft: (draft: SignupDraft) => sessionStorage.setItem(DRAFT, JSON.stringify(draft)),
  pendingEmail: () => read<string>(PENDING),
  setPendingEmail: (email: string) => sessionStorage.setItem(PENDING, JSON.stringify(email)),
  /**
   * Ce que la personne voulait faire en arrivant (« investir »), proposé ensuite au questionnaire.
   * En localStorage, seul de ce fichier : le lien de confirmation s'ouvre dans un autre onglet.
   */
  intention: () => {
    try {
      return localStorage.getItem(INTENTION);
    } catch {
      return null;
    }
  },
  setIntention: (value: string) => {
    try {
      if (value) localStorage.setItem(INTENTION, value);
      else localStorage.removeItem(INTENTION);
    } catch {
      // Stockage refusé : la question s'affichera sans proposition.
    }
  },
  clear: () => {
    sessionStorage.removeItem(DRAFT);
    sessionStorage.removeItem(PENDING);
  },
};
