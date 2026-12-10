import { getTranslations } from "next-intl/server";
import { ErrorPanel } from "@/components/layout/error-panel";
import { ButtonLink } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("Errors");
  return (
    <ErrorPanel
      code={t("notFoundCode")}
      title={t("notFoundTitle")}
      body={t("notFoundBody")}
      actions={<ButtonLink href="/">{t("backHome")}</ButtonLink>}
    />
  );
}
