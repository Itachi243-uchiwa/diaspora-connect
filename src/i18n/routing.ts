import { defineRouting } from "next-intl/routing";

// FE-A04 — français par défaut, anglais prêt. Le français garde des URL sans préfixe :
// le back-end renvoie vers /connexion et /autorisation (DIASPORA_OIDC_LOGIN_URI, _CONSENT_URI).
export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
