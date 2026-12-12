"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordField } from "@/features/signup/password-field";
import { Link, useRouter } from "@/i18n/navigation";
import { apiPost } from "@/lib/api/client";

/**
 * FE-D02 — nouveau mot de passe, depuis le lien reçu (valable 1 h, usage unique). Après succès,
 * toutes les sessions du membre sont coupées côté serveur : retour à la connexion.
 */
export function ResetPassword() {
  const t = useTranslations("Auth.reset");
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const [token] = useState(() => params.get("token"));
  const [password, setPassword] = useState("");
  const [acceptable, setAcceptable] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [linkProblem, setLinkProblem] = useState<"expired" | "invalid" | null>(token ? null : "invalid");
  const [sending, setSending] = useState(false);
  const onStrength = useCallback((value: boolean) => setAcceptable(value), []);

  // Le jeton ne reste ni dans l'historique ni dans le referrer.
  useEffect(() => {
    if (token) window.history.replaceState(null, "", window.location.pathname);
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const confirmation = String(new FormData(event.currentTarget).get("confirmation") ?? "");
    if (password.length < 10) return setError(t("short"));
    if (acceptable === false) return setError(t("weak"));
    if (password !== confirmation) return setError(t("mismatch"));
    setError(null);
    setSending(true);
    const result = await apiPost("/v1/password-resets/confirmation", { token, newPassword: password }, locale);
    setSending(false);
    if (result.ok) {
      router.replace({ pathname: "/connexion", query: { reinitialise: "1" } });
      return;
    }
    const { code } = result.error;
    if (code === "TOKEN_EXPIRED") setLinkProblem("expired");
    else if (code === "TOKEN_INVALID") setLinkProblem("invalid");
    else if (code === "PASSWORD_TOO_WEAK") setError(t("weak"));
    else setError(t("other"));
  }

  if (linkProblem) {
    return (
      <div>
        <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t(`${linkProblem}Title`)}</h1>
        <p className="mt-4 text-lg leading-relaxed text-fg-soft">{t(`${linkProblem}Body`)}</p>
        <Link href="/mot-de-passe-oublie" className="mt-8 inline-block text-accent">
          {t("newLink")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("title")}</h1>
      <p className="mt-3 text-fg-soft">{t("lead")}</p>
      <form onSubmit={submit} noValidate className="mt-8 grid gap-6">
        <PasswordField value={password} onChange={setPassword} onStrength={onStrength} />
        <Field name="confirmation" type="password" autoComplete="new-password" label={t("confirmation")} required />
        {error ? (
          <p role="alert" className="m-0 text-sm font-medium text-danger">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={sending} className="w-full sm:w-fit">
          {sending ? t("saving") : t("submit")}
        </Button>
      </form>
    </div>
  );
}
