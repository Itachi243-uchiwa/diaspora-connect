"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { signupStartAttributes } from "@/features/analytics/track";
import { useCityChoice } from "@/features/voyage/city-choice";
import { pinned, useScene } from "@/features/voyage/use-scene";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { Intent } from "./diaspora-cities";

const TICKETS: { key: Intent; src: string; tilt: string; stub: string; position?: string }[] = [
  {
    key: "return",
    src: "/images/kinshasa-boulevard-30-juin.jpg",
    tilt: "-rotate-2",
    stub: "bg-sky",
    position: "object-[62%_50%]",
  },
  { key: "business", src: "/images/entreprendre.jpg", tilt: "rotate-[1.5deg]", stub: "bg-flame" },
  { key: "job", src: "/images/emploi.jpg", tilt: "-rotate-1", stub: "bg-navy-900", position: "object-[50%_25%]" },
  { key: "invest", src: "/images/diaspora-id.jpg", tilt: "rotate-2", stub: "bg-sky", position: "object-[50%_35%]" },
  { key: "study", src: "/images/etudier.jpg", tilt: "-rotate-[1.5deg]", stub: "bg-flame" },
  { key: "project", src: "/images/engagement.jpg", tilt: "rotate-1", stub: "bg-navy-900" },
];

/**
 * Grand écran : la section est épinglée et le défilement fait passer les billets. Ailleurs, et quand
 * moins de mouvement est demandé, la rangée se fait glisser.
 */
export function TicketRail({ title, lead }: { title: string; lead: string }) {
  const t = useTranslations("Home.journeys");
  const hero = useTranslations("Home.hero");
  const from = hero(`cities.${useCityChoice() ?? "brussels"}`);
  const section = useRef<HTMLElement>(null);
  const rail = useRef<HTMLUListElement>(null);

  useScene(section, (element) => {
    const track = rail.current;
    const last = track?.lastElementChild as HTMLElement | null | undefined;
    if (!track || !last) return;
    const travel = last.offsetLeft + last.offsetWidth + track.offsetLeft + 40 - window.innerWidth;
    track.style.transform = window.innerWidth < 1024 ? "" : `translateX(${-pinned(element) * Math.max(travel, 0)}px)`;
  });

  return (
    <section
      ref={section}
      id="parcours"
      aria-labelledby="parcours-titre"
      className="relative flat-sun lg:motion-safe:h-[320svh]"
    >
      {/* « Voir mon parcours » descend au moment où le billet voulu est à l'écran. */}
      {TICKETS.map(({ key }, index) => (
        <span
          key={key}
          id={`parcours-${key}`}
          className="absolute scroll-mt-0"
          style={{ top: `calc((100% - 100svh) * ${index / (TICKETS.length - 1)})` }}
        />
      ))}
      <div className="flex flex-col justify-center gap-8 overflow-clip py-16 lg:gap-[3svh] lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh lg:motion-safe:min-h-[640px] lg:motion-safe:pt-[calc(var(--header)+1rem)] lg:motion-safe:pb-4">
        <div className="container-page grid w-full gap-4 lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-16">
          <h2
            id="parcours-titre"
            className="m-0 max-w-[26ch] title-section lg:text-[clamp(1.9rem,min(3.6vw,6svh),3.6rem)]"
          >
            {title}
          </h2>
          <p className="m-0 max-w-[46ch] leading-relaxed text-fg-soft">{lead}</p>
        </div>
        <div className="container-page w-full">
          <ul
            ref={rail}
            className="relative m-0 swipe list-none py-4 lg:gap-8 lg:motion-safe:mx-0 lg:motion-safe:w-max lg:motion-safe:overflow-visible lg:motion-safe:px-0"
          >
            {TICKETS.map(({ key, src, tilt, stub, position }) => (
              <li key={key} className="w-[80vw] max-w-[380px] lg:w-[380px]">
                <Link
                  href={{ pathname: "/inscription", query: { intention: key } }}
                  onFocus={(event) => {
                    // Au clavier, un billet hors de l'écran s'y amène en défilant la page.
                    if (event.currentTarget.matches(":focus-visible") && window.innerWidth >= 1024)
                      document.getElementById(`parcours-${key}`)?.scrollIntoView();
                  }}
                  className={cn(
                    "group flex h-full flex-col overflow-clip rounded-[28px] bg-white text-navy-900 no-underline transition-transform duration-500 ease-luxe hover:-translate-y-4 hover:rotate-0",
                    tilt,
                  )}
                  {...signupStartAttributes(`parcours-${key}`)}
                >
                  <span className="relative block h-48 overflow-clip lg:h-[clamp(110px,21svh,240px)]">
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="380px"
                      className={cn(
                        "object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.07]",
                        position,
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      "flex items-center justify-between gap-4 px-6 py-2.5 text-sm font-bold",
                      stub,
                      stub === "bg-sky" ? "text-navy-900" : "text-white",
                    )}
                  >
                    <span>{from}</span>
                    <svg
                      viewBox="-13 -12 27 24"
                      className="size-5 transition-transform duration-700 ease-luxe group-hover:translate-x-6"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M13 0 6-2.4.5-11h-3l2.4 8h-5.4l-2.4-3.2h-2L-8.7 0l-1.200 6.200h2l2.400-3.200h5.400l-2.400 8h3L6 2.400z" />
                    </svg>
                    <span>{t("destination")}</span>
                  </span>
                  <span className="relative flex flex-1 flex-col border-t-3 border-dashed border-sun p-6">
                    <span aria-hidden="true" className="absolute -top-4 -left-4 size-7 rounded-full bg-sun" />
                    <span aria-hidden="true" className="absolute -top-4 -right-4 size-7 rounded-full bg-sun" />
                    <span className="font-display text-[1.9rem] leading-none tracking-[-0.015em]">
                      {t(`items.${key}.name`)}
                    </span>
                    <span className="mt-3 block text-[15px] leading-relaxed text-navy-700">
                      {t(`items.${key}.body`)}
                    </span>
                    <span className="mt-auto block pt-4 font-semibold underline decoration-2 underline-offset-[0.3em]">
                      {t("start")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
