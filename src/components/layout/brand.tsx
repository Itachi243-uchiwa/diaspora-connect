import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandMark } from "./brand-mark";

export { BrandMark };

export async function Brand() {
  const t = await getTranslations("Brand");
  return (
    <Link href="/" aria-label={t("homeLink")} className="flex items-center gap-3 text-fg no-underline">
      <BrandMark />
      <span className="font-brand text-[12px] leading-none font-light tracking-[0.22em] whitespace-nowrap uppercase sm:text-[13px] sm:tracking-wordmark">
        {t("name")}
        <small className="mt-[7px] hidden text-[0.46em] tracking-[0.3em] text-accent sm:block">{t("tagline")}</small>
      </span>
    </Link>
  );
}
