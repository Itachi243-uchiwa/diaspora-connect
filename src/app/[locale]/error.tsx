"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { ErrorPanel } from "@/components/layout/error-panel";
import { Button, ButtonLink } from "@/components/ui/button";
import { reportError } from "@/lib/monitoring";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("Errors");

  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <ErrorPanel
      code={t("serverCode")}
      title={t("serverTitle")}
      body={t("serverBody")}
      actions={
        <>
          <Button onClick={reset}>{t("retry")}</Button>
          <ButtonLink href="/" variant="quiet">
            {t("backHome")}
          </ButtonLink>
        </>
      }
    />
  );
}
