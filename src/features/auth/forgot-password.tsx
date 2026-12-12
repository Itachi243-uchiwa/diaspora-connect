"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Link } from "@/i18n/navigation";
import { apiPost } from "@/lib/api/client";

/**
 * FE-D02 — demande de réinitialisation. La confirmation est la même que l'adresse corresponde
 * à un compte ou non : rien ne révèle l'existence d'un compte.
 */
export function ForgotPassword() {
  const t = useTranslations("Auth.forgot");
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "invalid" | "limited">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("invalid");
      return;
    }
    setState("sending");
    const result = await apiPost("/v1/password-resets", { email }, locale);
    setState(!result.ok && result.error.code === "TOO_MANY_ATTEMPTS" ? "limited" : "sent");
  }

  if (state === "sent") {
    return (
      <div role="status">
        <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("sentTitle")}</h1>
        <p className="mt-4 text-lg leading-relaxed text-fg-soft">{t("sentBody")}</p>
        <Link href="/connexion" className="mt-8 inline-block text-accent">
          {t("back")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("title")}</h1>
      <p className="mt-3 text-fg-soft">{t("lead")}</p>
      <form onSubmit={submit} noValidate className="mt-8 grid gap-6">
        <Field
          name="email"
          type="email"
          autoComplete="email"
          label={t("email")}
          error={state === "invalid" ? t("invalid") : undefined}
          required
        />
        {state === "limited" ? (
          <p role="alert" className="m-0 text-sm text-danger">
            {t("limited")}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" className="max-sm:w-full" disabled={state === "sending"}>
            {state === "sending" ? t("sending") : t("submit")}
          </Button>
          <Link href="/connexion" className="text-sm text-accent">
            {t("back")}
          </Link>
        </div>
      </form>
    </div>
  );
}
