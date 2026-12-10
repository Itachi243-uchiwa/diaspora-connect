"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { DIASPORA_CITIES, type CityId } from "./diaspora-cities";

function useMinuteClock(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const every = window.setInterval(tick, 15_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, []);
  return now;
}

/** Une case du tableau : les caractères tombent comme un volet, ligne après ligne. */
function Flap({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <span className={cn("inline-block flap", className)} style={{ "--delay": `${delay}ms` } as CSSProperties}>
      {text}
    </span>
  );
}

/**
 * Le tableau des arrivées de Kinshasa : une ligne par ville de la diaspora, avec l'heure qu'il
 * y est en ce moment. Choisir sa ligne, c'est dire d'où l'on vient ; le fil d'or de la ville
 * s'allume sur le globe. Rendu au serveur sans les heures (elles dépendent de l'instant).
 */
export function ArrivalsBoard({ value, onChange }: { value: CityId | null; onChange: (city: CityId) => void }) {
  const t = useTranslations("Home.board");
  const hero = useTranslations("Home.hero");
  const locale = useLocale();
  const now = useMinuteClock();
  const time = (timeZone: string) =>
    now ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone }).format(now) : "--:--";

  return (
    <div className="dark w-full overflow-hidden rounded-[22px] bg-navy-950 text-fg shadow-[0_30px_80px_-40px_rgb(4_12_34/0.9)] ring-1 ring-white/10">
      <div className="flex items-baseline justify-between gap-4 border-b border-white/10 px-6 py-5">
        <p className="m-0 font-brand text-[13px] tracking-[0.18em] uppercase">{t("title")}</p>
        <p className="m-0 font-brand text-[13px] text-gold-soft tabular-nums">
          <span className="sr-only">{t("kinshasaTime")} </span>
          {time("Africa/Kinshasa")}
        </p>
      </div>
      <div role="radiogroup" aria-label={t("label")}>
        <div
          aria-hidden="true"
          className="grid grid-cols-[1fr_4.2rem_3.6rem] gap-3 px-6 pt-4 pb-2 font-brand text-[10px] tracking-[0.16em] text-fg-soft uppercase sm:grid-cols-[1.4fr_1fr_1fr_1fr]"
        >
          <span>{t("from")}</span>
          <span>{t("flight")}</span>
          <span className="text-right sm:text-left">{t("localTime")}</span>
          <span className="hidden sm:block">{t("status")}</span>
        </div>
        {DIASPORA_CITIES.map((city, index) => {
          const selected = city.id === value;
          return (
            <button
              key={city.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(city.id)}
              className={cn(
                "grid w-full grid-cols-[1fr_4.2rem_3.6rem] items-center gap-3 border-t border-white/[0.06] px-6 py-3.5 text-left font-brand text-[14px] tracking-[0.12em] uppercase transition-colors duration-300 sm:grid-cols-[1.4fr_1fr_1fr_1fr]",
                selected ? "bg-gold text-navy-950" : "hover:bg-white/[0.05]",
              )}
            >
              <Flap text={hero(`cities.${city.id}`)} delay={300 + index * 90} />
              <Flap text={`DC ${101 + index}`} delay={360 + index * 90} className={selected ? "" : "text-gold-soft"} />
              <Flap
                text={time(city.timeZone)}
                delay={420 + index * 90}
                className="text-right tabular-nums sm:text-left"
              />
              <Flap
                text={selected ? t("yours") : t("status")}
                delay={480 + index * 90}
                className={cn("hidden sm:inline-block", selected ? "" : "text-fg-soft")}
              />
            </button>
          );
        })}
      </div>
      <p className="m-0 border-t border-white/10 px-6 py-4 text-xs text-fg-soft">{t("hint")}</p>
    </div>
  );
}
