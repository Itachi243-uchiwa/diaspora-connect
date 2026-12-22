"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { EVENTS, track } from "@/features/analytics/track";
import { Link, useRouter } from "@/i18n/navigation";
import { setSignedIn } from "@/features/member/session-hint";
import { apiPost } from "@/lib/api/client";
import { signupStore } from "./signup-store";

type State = "checking" | "expired" | "invalid" | "error";

/**
 * FE-C04 — arrivée depuis le lien reçu par e-mail. Le jeton est consommé une seule fois ; un
 * lien expiré propose un nouvel envoi, un lien déjà utilisé renvoie vers la connexion.
 */
export function ConfirmEmail() {
  const t = useTranslations("Signup.confirm");
  const locale = useLocale();
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [state, setState] = useState<State>("checking");
  const [resent, setResent] = useState<"idle" | "sent" | "error">("idle");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- pas de jeton dans l'URL
      setState("invalid");
      return;
    }
    // Le jeton ne doit pas rester dans l'historique ni dans le referrer.
    window.history.replaceState(null, "", window.location.pathname);
    void apiPost<{ sessionOpened: boolean }>("/v1/email-verifications/confirmation", { token }, locale).then(
      (result) => {
        if (result.ok) {
          signupStore.clear();
          track(EVENTS.signupComplete);
          if (result.data.sessionOpened) {
            setSignedIn(true);
            router.replace("/bienvenue");
          } else {
            // Lien ouvert dans un autre navigateur que celui de l'inscription : l'adresse est confirmée,
            // mais le back-end demande le mot de passe (voir son README-DEV, FE-C04).
            const welcome = locale === "en" ? "/en/bienvenue" : "/bienvenue";
            router.replace(`/connexion?confirme=1&suivant=${encodeURIComponent(welcome)}`);
          }
        } else {
          setState(
            result.error.code === "TOKEN_EXPIRED"
              ? "expired"
              : result.error.code === "TOKEN_INVALID"
                ? "invalid"
                : "error",
          );
        }
      },
    );
  }, [token, locale, router]);

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    const result = await apiPost("/v1/email-verifications/resend", { email }, locale);
    setResent(result.ok ? "sent" : "error");
  }

  if (state === "checking") {
    return (
      <div role="status" className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="size-5 animate-spin rounded-full border-2 border-action border-t-transparent"
        />
        <p className="m-0 text-lg">{t("checking")}</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t(`${state}Title`)}</h1>
      <p className="mt-4 text-lg leading-relaxed text-fg-soft">{t(`${state}Body`)}</p>

      {state === "expired" ? (
        resent === "sent" ? (
          <p role="status" className="mt-8 rounded-card bg-success-soft p-4 text-success">
            {t("resent")}
          </p>
        ) : (
          <form onSubmit={resend} className="mt-8 grid max-w-md gap-4">
            <Field name="email" type="email" autoComplete="email" label={t("emailLabel")} required />
            <Button type="submit" className="w-full sm:w-fit">
              {t("resend")}
            </Button>
            {resent === "error" ? (
              <p role="alert" className="m-0 text-sm text-danger">
                {t("resendError")}
              </p>
            ) : null}
          </form>
        )
      ) : (
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/connexion" className="text-accent">
            {t("signIn")}
          </Link>
        </div>
      )}
    </div>
  );
}
