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

type Welcome = { dcjId: string; firstName?: string; intention?: string };

const DRAFT = "dc-signup-draft";
const PENDING = "dc-signup-email";
const WELCOME = "dc-welcome";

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
  /** Après confirmation : l'identifiant DC et le prénom, pour l'écran de bienvenue. */
  welcome: () => read<Welcome>(WELCOME),
  setWelcome: (value: Welcome) => sessionStorage.setItem(WELCOME, JSON.stringify(value)),
  clear: () => {
    sessionStorage.removeItem(DRAFT);
    sessionStorage.removeItem(PENDING);
  },
};
