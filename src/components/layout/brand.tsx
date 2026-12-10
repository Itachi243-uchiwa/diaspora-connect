import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandMark } from "./brand-mark";

export { BrandMark };

export async function Brand() {
  const t = await getTranslations("Brand");
  return (
    <Link href="/" aria-label={t("homeLink")} className="flex items-center gap-3 text-white no-underline">
      <BrandMark />
      <span className="font-display text-[13px] leading-none font-light tracking-wordmark whitespace-nowrap uppercase">
        {t("name")}
        <small className="mt-[7px] block text-[0.46em] tracking-[0.3em] text-gold">{t("tagline")}</small>
      </span>
    </Link>
  );
}
