import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/layout/brand-mark";
import { ButtonLink } from "@/components/ui/button";
import { signupStartAttributes } from "@/features/analytics/track";

export async function Closing() {
  const t = await getTranslations("Home.closing");
  return (
    <section className="container-page pb-16 lg:pb-32">
      <div className="flex flex-col items-start gap-7 border-t border-line pt-12 lg:flex-row lg:items-end lg:justify-between lg:pt-20">
        <div className="flex items-start gap-6">
          <span className="hidden text-fg sm:block">
            <BrandMark size={72} />
          </span>
          <h2 data-reveal="rise" className="m-0 max-w-[24ch] text-[clamp(1.8rem,3.2vw,2.8rem)] leading-[1.12]">
            {t("title")}
          </h2>
        </div>
        <div className="flex w-full flex-wrap gap-3 lg:w-auto">
          <ButtonLink href="/inscription" className="max-sm:w-full" {...signupStartAttributes("closing")}>
            {t("cta")}
          </ButtonLink>
          <ButtonLink href="/contact" variant="quiet" className="max-sm:w-full">
            {t("secondary")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
