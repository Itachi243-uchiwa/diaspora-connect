import Script from "next/script";
import { PRIVATE_PATHS } from "@/lib/seo/site";

const SRC = process.env.NEXT_PUBLIC_UMAMI_SRC;
const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const DOMAINS = process.env.NEXT_PUBLIC_UMAMI_DOMAINS;

/**
 * FE-A06 — mesure d'audience par Umami, auto-hébergé à côté du back-end.
 *
 * Umami ne dépose aucun cookie et ne garde aucun identifiant persistant : pas de bandeau
 * bloquant. Il ne mesure que les pages publiques. Les espaces privés et l'autorisation OIDC ne
 * sont jamais envoyés. Les paramètres d'URL non plus : ils portent des jetons d'invitation ou
 * des codes d'autorisation.
 *
 * Sans configuration (développement, préproduction), rien n'est chargé.
 */
export function Analytics() {
  if (!SRC || !WEBSITE_ID) return null;

  // Filtre exécuté par Umami avant chaque envoi : null annule l'envoi.
  const beforeSend = `window.__dcBeforeSend = function (type, payload) {
  var path = (payload && payload.url) || location.pathname;
  path = path.replace(/^\\/en(?=\\/|$)/, "") || "/";
  var blocked = ${JSON.stringify(PRIVATE_PATHS)};
  for (var i = 0; i < blocked.length; i++) {
    if (path === blocked[i] || path.indexOf(blocked[i] + "/") === 0) return null;
  }
  return payload;
};`;

  return (
    <>
      <Script id="umami-filter" strategy="afterInteractive">
        {beforeSend}
      </Script>
      <Script
        src={SRC}
        strategy="afterInteractive"
        data-website-id={WEBSITE_ID}
        data-before-send="__dcBeforeSend"
        data-exclude-search="true"
        data-do-not-track="true"
        {...(DOMAINS ? { "data-domains": DOMAINS } : {})}
      />
    </>
  );
}
