"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { ButtonLink } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { signupStore } from "./signup-store";

const noop = () => () => {};
const read = () => JSON.stringify(signupStore.welcome());

/**
 * FE-C05 — bienvenue : l'identifiant DC et ce qu'il est, la carte à son nom, et le profil à
 * compléter. La complétude ne compte que ce qui est réellement connu à ce stade.
 */
export function Welcome() {
  const t = useTranslations("Signup.welcome");
  const raw = useSyncExternalStore(noop, read, () => "null");
  const welcome = JSON.parse(raw) as ReturnType<typeof signupStore.welcome>;

  if (!welcome) {
    return (
      <div>
        <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("missingTitle")}</h1>
        <p className="mt-4 text-fg-soft">{t("missingBody")}</p>
        <Link href="/connexion" className="mt-8 inline-block text-accent">
          {t("signIn")}
        </Link>
      </div>
    );
  }

  const checklist = [
    { key: "account", done: true },
    { key: "email", done: true },
    { key: "residence", done: true },
    { key: "intention", done: Boolean(welcome.intention) },
    { key: "sector", done: false },
    { key: "skills", done: false },
  ] as const;
  const score = Math.round((checklist.filter((item) => item.done).length / checklist.length) * 100);

  return (
    <div>
      <p className="m-0 text-sm text-accent">{t("kicker")}</p>
      <h1 className="mt-4 text-[clamp(2.2rem,3.8vw,3.2rem)] leading-[1.08]">
        {welcome.firstName ? t("titleNamed", { name: welcome.firstName }) : t("title")}
      </h1>

      <div className="mt-10 aspect-[1.586] w-full max-w-[420px] overflow-hidden rounded-[22px] bg-navy-900 p-6 text-white shadow-[0_30px_70px_-35px_rgb(4_12_34/0.7)] ring-1 ring-white/10">
        <div className="relative flex h-full flex-col justify-between">
          <div aria-hidden="true" className="pointer-events-none absolute -inset-6 bg-kuba opacity-[0.07]" />
          <div className="relative flex items-center gap-3">
            <BrandMark size={36} tone="dark" />
            <span className="font-brand text-[11px] tracking-[0.32em] uppercase">Diaspora ID</span>
          </div>
          <div className="relative">
            <p className="m-0 text-xs text-navy-300">{t("idLabel")}</p>
            <p className="m-0 mt-1 font-brand text-[clamp(1.5rem,4vw,2rem)] font-light tracking-[0.12em] tabular-nums">
              {welcome.dcjId}
            </p>
          </div>
        </div>
      </div>
      <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-fg-soft">{t("idExplain")}</p>

      <section aria-labelledby="completude" className="mt-12 rounded-[22px] border border-line bg-raised p-6 sm:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="completude" className="m-0 text-xl">
            {t("profileTitle")}
          </h2>
          <p className="m-0 font-display text-3xl tabular-nums">{score} %</p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t("profileTitle")}
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-line"
        >
          <div className="h-full rounded-full bg-gold" style={{ width: `${score}%` }} />
        </div>
        <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
          {checklist.map((item) => (
            <li
              key={item.key}
              className={cn("flex items-center gap-3 text-sm", item.done ? "text-fg" : "text-fg-soft")}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full border text-[11px]",
                  item.done ? "border-gold bg-gold text-navy-950" : "border-line",
                )}
              >
                {item.done ? "✓" : ""}
              </span>
              <span>
                {t(`items.${item.key}`)}
                <span className="sr-only"> {item.done ? t("done") : t("todo")}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 mb-0 text-sm text-fg-soft">{t("profileBody")}</p>
        <ButtonLink href="/connexion" className="mt-6">
          {t("complete")}
        </ButtonLink>
      </section>
    </div>
  );
}
