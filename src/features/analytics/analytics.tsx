import Script from "next/script";
import { PRIVATE_PATHS } from "@/lib/seo/site";

const SRC = process.env.NEXT_PUBLIC_UMAMI_SRC;
const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const DOMAINS = process.env.NEXT_PUBLIC_UMAMI_DOMAINS;

// Pages jamais mesurées. L'inscription l'est, réduite à son chemin, pour suivre son entonnoir.
// Le parcours d'inscription est mesuré (sans paramètres) : c'est son entonnoir que la direction suit.
const FUNNEL: readonly string[] = ["/inscription", "/verification-email", "/bienvenue"];
const UNTRACKED = PRIVATE_PATHS.filter((path) => !FUNNEL.includes(path));

/**
 * FE-A06 — mesure d'audience par Umami, auto-hébergé à côté du back-end.
 *
 * Umami ne dépose aucun cookie et ne garde aucun identifiant persistant : pas de bandeau
 * bloquant. Les espaces membre et agent, la connexion et l'autorisation OIDC ne sont jamais
 * mesurés ; l'inscription l'est, sans paramètres. Les paramètres d'URL non plus : ils portent des jetons d'invitation ou
 * des codes d'autorisation.
 *
 * Sans configuration (développement, préproduction), rien n'est chargé.
 */
export function Analytics() {
  if (!SRC || !WEBSITE_ID) return null;

  // Filtre exécuté par Umami avant chaque envoi : null annule l'envoi. L'URL est relue par le
  // parseur du navigateur (pas de comparaison de chaînes brutes) ; en cas de doute, rien ne part.
  const beforeSend = `(function () {
  var blocked = ${JSON.stringify(UNTRACKED)};
  function clean(raw) {
    if (!raw) return { path: "", private: false };
    var u = new URL(raw, location.origin);
    var path = u.pathname.replace(/^\\/en(?=\\/|$)/, "").replace(/\\/+$/, "") || "/";
    var priv = blocked.some(function (b) { return path === b || path.indexOf(b + "/") === 0; });
    return { path: u.origin === location.origin ? u.pathname : u.origin + u.pathname, private: priv && u.origin === location.origin };
  }
  window.__dcBeforeSend = function (type, payload) {
    try {
      var page = clean(payload.url || location.href);
      if (page.private) return null;
      payload.url = page.path;
      if (payload.referrer) {
        var ref = clean(payload.referrer);
        if (ref.private) delete payload.referrer;
        else payload.referrer = ref.path;
      }
      return payload;
    } catch (e) {
      return null;
    }
  };
})();`;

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
