import { getTranslations } from "next-intl/server";
import { DrcSash } from "@/components/brand/drc-flag";
import { ButtonLink } from "@/components/ui/button";
import { signupStartAttributes } from "@/features/analytics/track";

/** L'arrivée : la page se termine dans le drapeau. */
export async function Closing() {
  const t = await getTranslations("Home.closing");
  return (
    <section className="relative isolate overflow-clip flat-sky">
      <DrcSash className="absolute right-0 bottom-0 -z-10 w-[62vw] max-w-[300px] overflow-visible lg:h-full lg:w-auto lg:max-w-none" />
      <div className="container-page pt-16 pb-[64vw] sm:pb-72 lg:py-36">
        <h2 className="m-0 max-w-[17ch] text-[clamp(2.4rem,4.8vw,4.5rem)] leading-[1.02]">{t("title")}</h2>
        <div className="mt-10 flex flex-wrap gap-3 lg:mt-14">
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
