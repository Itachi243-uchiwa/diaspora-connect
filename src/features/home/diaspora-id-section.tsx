import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/layout/brand-mark";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { FlightPath, Wax } from "@/features/voyage/shapes";
import { TiltCard } from "@/features/voyage/tilt-card";
import { signupStartAttributes } from "@/features/analytics/track";

const STEPS = ["one", "two", "three"] as const;

/** La carte, telle qu'elle est délivrée : seul objet bleu nuit et or du site. */
async function IdCard() {
  const t = await getTranslations("Home.id.card");
  return (
    <div
      role="img"
      aria-label={t("alt")}
      className="relative aspect-[1.586] w-full overflow-clip bg-navy-900 text-white"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.07]" />
      <svg aria-hidden="true" viewBox="0 0 460 290" className="absolute inset-0 h-full w-full" fill="none">
        <path d="M-20 250 C 120 220, 300 130, 480 20" stroke="#c4822b" strokeOpacity="0.45" strokeWidth="0.8" />
        <path d="M-20 270 C 140 240, 320 150, 480 50" stroke="#c4822b" strokeOpacity="0.2" strokeWidth="0.6" />
      </svg>
      <div aria-hidden="true" className="relative flex h-full flex-col justify-between p-6 sm:p-7">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <BrandMark size={40} tone="dark" />
            <span className="font-brand text-[11px] font-normal tracking-[0.32em] uppercase">{t("label")}</span>
          </div>
          {/* Puce : la matière d'une vraie carte. */}
          <div className="grid h-8 w-11 grid-cols-3 gap-px overflow-hidden rounded-md bg-gold/70 p-px">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="bg-gold-soft/80" />
            ))}
          </div>
        </div>
        <div>
          <p className="m-0 font-brand text-[clamp(1.4rem,3.4vw,2.6rem)] font-normal tracking-[0.12em] tabular-nums">
            DC-7K3Q9M
          </p>
          <div className="mt-4 flex items-end justify-between gap-4 text-[11px] lg:text-[13px]">
            <div>
              <p className="m-0 text-sm text-white">{t("holder")}</p>
              <p className="m-0 mt-1 text-navy-300">{t("since")}</p>
            </div>
            <dl className="m-0 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-right">
              <dt className="text-navy-300">{t("residence")}</dt>
              <dd className="m-0">{t("residenceValue")}</dd>
              <dt className="text-navy-300">{t("intent")}</dt>
              <dd className="m-0">{t("intentValue")}</dd>
              <dt className="text-navy-300">{t("sector")}</dt>
              <dd className="m-0">{t("sectorValue")}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Le dos, vu un instant quand la carte se retourne. */
function CardBack() {
  return (
    <div className="grid h-full place-items-center rounded-[4.2%/6.4%] bg-navy-900">
      <BrandMark size={120} tone="dark" />
    </div>
  );
}

/**
 * FE-B05 — le Diaspora ID en trois étapes, la carte sur son aplat, et le bouton vers le vrai
 * parcours d'inscription.
 *
 * `intro` : la section ouvre la page Diaspora ID et en porte le titre.
 */
export async function DiasporaIdSection({ intro }: { intro?: { title: string; lead: string } }) {
  const t = await getTranslations("Home.id");
  const Title = intro ? "h1" : "h2";
  return (
    <section aria-labelledby="diaspora-id-titre" className={cn("page-grid", intro && "-mt-[var(--header)]")}>
      <div
        className={cn(
          "col-[content] py-14 lg:col-[2/8] lg:py-28 lg:pr-16",
          intro && "pt-[calc(var(--header)+2.5rem)] lg:pt-[calc(var(--header)+4rem)]",
        )}
      >
        <Title
          id="diaspora-id-titre"
          className={intro ? "m-0 max-w-[14ch] title-page" : "m-0 max-w-[18ch] title-section"}
        >
          {intro?.title ?? t("title")}
        </Title>
        <p className="mt-6 mb-0 max-w-[48ch] text-lg leading-relaxed text-fg-soft">{intro?.lead ?? t("lead")}</p>
        <ol className="m-0 mt-10 list-none p-0">
          {STEPS.map((key, index) => (
            <li key={key} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-5">
              <span className="text-lg font-bold tabular-nums">{index + 1}</span>
              <div>
                <h3 className="m-0 text-lg tracking-normal">{t(`steps.${key}.name`)}</h3>
                <p className="m-0 mt-1 max-w-[50ch] leading-relaxed text-fg-soft">{t(`steps.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <ButtonLink href="/inscription" className="mt-6 max-sm:w-full" {...signupStartAttributes("diaspora-id")}>
          {t("cta")}
        </ButtonLink>
      </div>
      <figure className="relative isolate col-[full] m-0 flex flex-col items-center justify-center gap-14 overflow-clip flat-sky px-6 py-16 lg:col-[8/full-end] lg:px-12 lg:pt-[var(--header)]">
        <Wax className="absolute top-1/2 left-1/2 -z-10 -mt-[60%] -ml-[60%] w-[120%] text-white opacity-25" />
        <FlightPath className="absolute top-[14%] left-[8%] -z-10 w-[84%]" />
        <TiltCard back={<CardBack />} className="w-full max-w-[540px]">
          <IdCard />
        </TiltCard>
        {/* Pas de KYC dans ce projet : la carte ne doit jamais passer pour un document officiel. */}
        <figcaption className="max-w-[44ch] text-center text-sm leading-relaxed">{t("notId")}</figcaption>
      </figure>
    </section>
  );
}
