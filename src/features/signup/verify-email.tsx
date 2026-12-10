"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { apiPost } from "@/lib/api/client";
import { signupStore } from "./signup-store";

const COOLDOWN = 60;
const noop = () => () => {};

/**
 * FE-C03 — « vérifiez votre boîte » : l'adresse affichée, un renvoi temporisé (60 s, le
 * back-end limite aussi), de l'aide si rien n'arrive, et la possibilité de corriger l'adresse.
 */
export function VerifyEmail() {
  const t = useTranslations("Signup.verify");
  const locale = useLocale();
  const email = useSyncExternalStore(
    noop,
    () => signupStore.pendingEmail(),
    () => null,
  );
  const [wait, setWait] = useState(COOLDOWN);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "limited">("idle");

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function resend() {
    if (!email) return;
    setStatus("sending");
    const result = await apiPost("/v1/email-verifications/resend", { email }, locale);
    if (result.ok) {
      setStatus("sent");
      setWait(COOLDOWN);
    } else setStatus(result.error.code === "TOO_MANY_ATTEMPTS" ? "limited" : "error");
  }

  if (!email) {
    return (
      <div>
        <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("lostTitle")}</h1>
        <p className="mt-4 text-fg-soft">{t("lostBody")}</p>
        <Link href="/inscription" className="mt-8 inline-block text-accent">
          {t("restart")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="size-14 text-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <rect x="5" y="11" width="38" height="27" rx="4" />
        <path d="m6 13 18 14 18-14" />
      </svg>
      <h1 className="mt-8 text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("title")}</h1>
      <p className="mt-4 text-lg leading-relaxed text-fg-soft">
        {t.rich("body", { email: () => <strong className="font-semibold break-all text-fg">{email}</strong> })}
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Button type="button" onClick={resend} disabled={wait > 0 || status === "sending"}>
          {wait > 0 ? t("resendIn", { seconds: wait }) : status === "sending" ? t("sending") : t("resend")}
        </Button>
        <Link href="/inscription" className="text-sm text-accent">
          {t("fix")}
        </Link>
      </div>
      <p role="status" className="mt-4 min-h-6 text-sm text-fg-soft">
        {status === "sent" ? t("sent") : status === "limited" ? t("limited") : status === "error" ? t("error") : ""}
      </p>

      <details className="mt-10 border-t border-line pt-6">
        <summary className="cursor-pointer font-semibold">{t("helpTitle")}</summary>
        <ul className="mt-4 grid gap-2 pl-5 leading-relaxed text-fg-soft">
          {(t.raw("help") as string[]).map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
