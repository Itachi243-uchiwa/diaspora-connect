import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { HeroInteractive } from "./hero-interactive";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/**
 * FE-B01 — le titre est rendu au serveur et visible sans défilement ; la phrase interactive
 * et le globe s'y ajoutent au client.
 */
export async function Hero() {
  const t = await getTranslations("Home.hero");
  const lines = t.raw("titleLines") as string[];

  return (
    <section className="relative isolate overflow-hidden">
      <HeroInteractive>
        <p className="m-0 settle text-sm" style={delay(80)}>
          <span lang="ln" className="font-display text-base text-accent italic">
            {t("welcome")}
          </span>
          <span className="ml-2 text-fg-soft">{t("welcomeGloss")}</span>
        </p>
        <h1 aria-label={t("title")} className="mt-4 text-[clamp(2.5rem,4.6vw,4.2rem)] leading-[1.02] lg:mt-6">
          {lines.map((line, index) => (
            <span key={index} aria-hidden="true" className="block overflow-hidden pb-[0.1em]">
              <span className="block rise" style={delay(160 + index * 120)}>
                {line}
              </span>
            </span>
          ))}
        </h1>
      </HeroInteractive>
    </section>
  );
}
