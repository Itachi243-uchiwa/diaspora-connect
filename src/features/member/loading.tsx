"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** Attente ou échec du chargement, communs aux écrans de l'espace membre. */
export function Loading({ failed }: { failed: boolean }) {
  const t = useTranslations("Member");
  if (failed)
    return (
      <div role="alert">
        <p className="m-0 text-fg-soft">{t("loadError")}</p>
        <Button type="button" variant="quiet" className="mt-6" onClick={() => window.location.reload()}>
          {t("retry")}
        </Button>
      </div>
    );
  return (
    <div role="status" className="flex items-center gap-4">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-gold border-t-transparent motion-reduce:animate-none"
      />
      <span>{t("loading")}</span>
    </div>
  );
}
