"use client";

import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { signupStartAttributes } from "@/features/analytics/track";
import { useSignedIn } from "@/features/member/session-hint";

/** Connexion et inscription, ou « Mon espace » pour une personne déjà connectée. */
export function AccountLinks({ source, size }: { source: string; size?: "sm" | "md" }) {
  const t = useTranslations("Nav");
  if (useSignedIn())
    return (
      <ButtonLink href="/espace" variant="gold" size={size}>
        {t("space")}
      </ButtonLink>
    );
  return (
    <>
      <ButtonLink href="/connexion" variant="quiet" size={size}>
        {t("login")}
      </ButtonLink>
      <ButtonLink href="/inscription" variant="gold" size={size} {...signupStartAttributes(source)}>
        {t("register")}
      </ButtonLink>
    </>
  );
}
