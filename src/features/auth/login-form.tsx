"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Link, useRouter } from "@/i18n/navigation";
import { setSignedIn } from "@/features/member/session-hint";
import { apiPost } from "@/lib/api/client";
import { safeNext } from "./safe-next";

type Failure = { kind: "credentials" } | { kind: "locked"; minutes: number } | { kind: "network" } | { kind: "other" };

/**
 * FE-D01 / FE-D03 — connexion. Le back-end répond de la même façon pour un compte inconnu, un
 * mauvais mot de passe ou une adresse pas encore confirmée (rien ne révèle qu'un compte existe) :
 * le message reste générique et propose, sans rien affirmer, de renvoyer le lien de confirmation.
 */
export function LoginForm() {
  const t = useTranslations("Auth.login");
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const [failure, setFailure] = useState<Failure | null>(null);
  const [sending, setSending] = useState(false);
  const [resent, setResent] = useState(false);
  const [email, setEmail] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    if (!email.trim() || !password) {
      setFailure({ kind: "credentials" });
      return;
    }
    setSending(true);
    setResent(false);
    const result = await apiPost("/v1/sessions", { email: email.trim(), password }, locale);
    setSending(false);
    if (result.ok) {
      setSignedIn(true);
      const next = params.get("suivant");
      // Une page demandée est un chemin déjà localisé : on y va tel quel ; sinon, l'espace membre.
      if (next) window.location.assign(safeNext(next));
      else router.replace("/espace");
      return;
    }
    const { code, retryAfter } = result.error;
    if (code === "TOO_MANY_ATTEMPTS")
      setFailure({ kind: "locked", minutes: Math.max(1, Math.ceil((retryAfter ?? 60) / 60)) });
    else if (code === "INVALID_CREDENTIALS" || result.error.status === 400) setFailure({ kind: "credentials" });
    else if (code === "NETWORK") setFailure({ kind: "network" });
    else setFailure({ kind: "other" });
  }

  async function resendConfirmation() {
    await apiPost("/v1/email-verifications/resend", { email: email.trim() }, locale);
    // Réponse identique que l'adresse existe ou non : on confirme l'envoi sans rien conclure.
    setResent(true);
  }

  return (
    <div>
      <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("title")}</h1>
      <p className="mt-3 text-fg-soft">{t("lead")}</p>

      {params.get("confirme") && !failure ? (
        <p role="status" className="mt-8 rounded-card bg-success-soft p-4 text-sm text-success">
          {t("confirmed")}
        </p>
      ) : null}

      {params.get("reinitialise") && !failure ? (
        <p role="status" className="mt-8 rounded-card bg-success-soft p-4 text-sm text-success">
          {t("resetDone")}
        </p>
      ) : null}

      {failure ? (
        <div
          role="alert"
          className="mt-8 rounded-card border border-danger/30 bg-danger-soft p-5 text-sm leading-relaxed text-danger"
        >
          {failure.kind === "locked" ? (
            <p className="m-0">{t("locked", { minutes: failure.minutes })}</p>
          ) : failure.kind === "credentials" ? (
            <>
              <p className="m-0 font-semibold">{t("invalid")}</p>
              <p className="m-0 mt-2 text-fg-soft">{t("invalidHelp")}</p>
              {email.trim() ? (
                resent ? (
                  <p className="m-0 mt-3 text-fg">{t("resent")}</p>
                ) : (
                  <button
                    type="button"
                    onClick={resendConfirmation}
                    className="mt-3 font-semibold text-accent underline underline-offset-4"
                  >
                    {t("resend")}
                  </button>
                )
              ) : null}
            </>
          ) : (
            <p className="m-0">{failure.kind === "network" ? t("network") : t("other")}</p>
          )}
        </div>
      ) : null}

      <form onSubmit={submit} noValidate className="mt-8 grid gap-6">
        <Field
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          label={t("email")}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <div className="grid gap-2">
          <Field name="password" type="password" autoComplete="current-password" label={t("password")} required />
          <Link href="/mot-de-passe-oublie" className="w-fit text-sm text-accent">
            {t("forgot")}
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <Button type="submit" className="max-sm:w-full" disabled={sending}>
            {sending ? t("signingIn") : t("submit")}
          </Button>
          <p className="m-0 text-sm text-fg-soft">
            {t("noAccount")}{" "}
            <Link href="/inscription" className="text-accent">
              {t("signUp")}
            </Link>
          </p>
        </div>
        <p className="m-0 text-sm text-fg-soft">
          {t.rich("support", {
            contact: (chunks) => (
              <Link href="/contact" className="text-accent">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </form>
    </div>
  );
}
