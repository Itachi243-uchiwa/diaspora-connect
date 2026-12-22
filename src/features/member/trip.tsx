"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { Icon, iconFor, type IconName } from "@/components/ui/icons";
import type { Answer, Question } from "./types";

const KINSHASA = "/images/kinshasa-boulevard-30-juin.jpg";
const KINSHASA_CREDIT = "Photo MONUSCO / Myriam Asmani, CC BY-SA 2.0";

/** La photo du billet : l'objectif choisi en dernier, Kinshasa par défaut. */
const VIEWS: Record<string, string> = {
  FIND_JOB: "/images/emploi.jpg",
  START_BUSINESS: "/images/entreprendre.jpg",
  INVEST: "/images/diaspora-id.jpg",
  TRAIN: "/images/etudier.jpg",
  MEET: "/images/engagement.jpg",
  SUPPORT_PROJECT: "/images/projet.jpg",
};
const ALL_VIEWS = [KINSHASA, ...Object.values(VIEWS)];

export type Trip = {
  from: string;
  /** Province visée ; absente tant qu'elle n'est pas choisie. */
  to?: string;
  view: string;
  /** Part des questions répondues, de 0 à 1 : l'avion avance. */
  progress: number;
  facts: { key: string; icon: IconName; label: string }[];
};

/** Le voyage raconté par les réponses : d'où l'on part, où l'on va, pour quoi faire. */
export function buildTrip(questions: Question[], answers: Map<string, Answer>, from: string, progress: number): Trip {
  const label = (question: string, option?: string) =>
    questions.find((q) => q.code === question)?.options.find((o) => o.code === option)?.label;
  const first = (question: string) => answers.get(question)?.options[0];
  const goals = answers.get("MOTIVATIONS")?.options ?? [];

  const facts = ["PROFILE", "SECTOR", "TIMEFRAME"].flatMap((question) => {
    const text = label(question, first(question));
    const icon: IconName = question === "TIMEFRAME" ? "calendar" : iconFor(first(question) ?? "");
    return text ? [{ key: question, icon, label: text }] : [];
  });
  const goal = goals.at(-1);
  if (goal) facts.splice(1, 0, { key: "MOTIVATIONS", icon: iconFor(goal), label: label("MOTIVATIONS", goal) ?? "" });

  return {
    from: label("RESIDENCE_COUNTRY", first("RESIDENCE_COUNTRY")) ?? from,
    // « Pas encore décidé » n'est pas un lieu : la destination reste le pays.
    to: first("TARGET_PROVINCE")?.startsWith("CD-") ? label("TARGET_PROVINCE", first("TARGET_PROVINCE")) : undefined,
    view: VIEWS[goals.findLast((code) => code in VIEWS) ?? ""] ?? KINSHASA,
    progress,
    facts,
  };
}

// Arc de la traînée de l'avion, comme sur le logo : une courbe de Bézier quadratique.
const A = [12, 70] as const;
const B = [160, -26] as const;
const C = [308, 70] as const;
const at = (t: number, i: 0 | 1) => (1 - t) ** 2 * A[i] + 2 * (1 - t) * t * B[i] + t ** 2 * C[i];
const slope = (t: number, i: 0 | 1) => 2 * (1 - t) * (B[i] - A[i]) + 2 * t * (C[i] - B[i]);

/** La ligne du voyage : trait plein parcouru, reste en pointillé, avion à la jointure. */
export function Route({ progress, className }: { progress: number; className?: string }) {
  const t = Math.min(Math.max(progress, 0.04), 0.96);
  const angle = (Math.atan2(slope(t, 1), slope(t, 0)) * 180) / Math.PI;
  const path = `M${A.join(" ")} Q${B.join(" ")} ${C.join(" ")}`;
  return (
    <svg viewBox="0 0 320 84" aria-hidden="true" fill="none" className={cn("block w-full overflow-visible", className)}>
      <path d={path} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="2 6" />
      <path
        d={path}
        pathLength={1}
        className="stroke-fg transition-[stroke-dashoffset] duration-1000 ease-luxe"
        strokeWidth="2"
        strokeDasharray="1"
        strokeDashoffset={1 - t}
      />
      <circle cx={A[0]} cy={A[1]} r="4" className="fill-fg" />
      <path
        d={`M${C[0]} ${C[1] - 8}l8 8-8 8-8-8z`}
        className={cn("stroke-fg transition-[fill] duration-700", progress >= 1 ? "fill-fg" : "fill-transparent")}
        strokeWidth="1.5"
      />
      <g
        className="transition-transform duration-1000 ease-luxe"
        style={{ transform: `translate(${at(t, 0)}px, ${at(t, 1)}px) rotate(${angle}deg)` }}
      >
        <path
          d="M11 0 5 -2.2 0.5 -9h-2.5l2 6.6h-4.5l-2 -2.6h-1.8l1 5 -1 5h1.8l2 -2.6h4.5l-2 6.6h2.5l4.5 -6.8z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

/** La photo de l'objectif choisi en dernier ; Kinshasa par défaut. */
export function View({ trip }: { trip: Trip }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden">
      {ALL_VIEWS.map((src) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="420px"
          className={cn(
            "object-cover transition-opacity duration-500",
            src === trip.view ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
    </div>
  );
}

/** Le billet, à droite du questionnaire : il se remplit à chaque réponse.  */
export function TravelPass({ trip }: { trip: Trip }) {
  const t = useTranslations("Member.trip");
  return (
    <div className="relative overflow-clip rounded-[28px] flat-sky">
      <View trip={trip} />
      <div className="px-8 pt-3 pb-7">
        <p className="m-0 h-4 text-xs text-fg-soft">{trip.view === KINSHASA ? KINSHASA_CREDIT : ""}</p>
        <Route progress={trip.progress} className="mt-4" />
        <div className="mt-2 flex items-start justify-between gap-6">
          <Place caption={t("from")} name={trip.from} />
          <Place caption={t("to")} name={trip.to ?? t("drc")} end />
        </div>
      </div>
      <div aria-hidden="true" className="relative border-t-3 border-dashed border-canvas">
        <span className="absolute -top-4 -left-4 size-7 rounded-full bg-canvas" />
        <span className="absolute -top-4 -right-4 size-7 rounded-full bg-canvas" />
      </div>
      <ul className="relative m-0 grid min-h-[132px] list-none content-center gap-3 px-8 py-6">
        {trip.facts.length === 0 ? <li className="text-sm text-fg-soft">{t("empty")}</li> : null}
        {trip.facts.map((fact) => (
          <li key={fact.key + fact.label} className="flex items-center gap-3 text-sm">
            <Icon name={fact.icon} className="size-5 text-accent" />
            {fact.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Place({ caption, name, end = false }: { caption: string; name: string; end?: boolean }) {
  return (
    <p className={cn("m-0 min-w-0", end && "text-right")}>
      <span className="block text-xs text-fg-soft">{caption}</span>
      <span key={name} className="block font-display text-xl leading-tight font-normal">
        {name}
      </span>
    </p>
  );
}

/** Sur téléphone, le billet tient en une ligne au-dessus de la question. */
export function RouteStrip({ trip }: { trip: Trip }) {
  const t = useTranslations("Member.trip");
  return (
    <div className="relative rounded-[24px] flat-sky px-5 pt-5 pb-4">
      <Route progress={trip.progress} className="relative mx-auto max-w-[320px]" />
      <div className="relative mt-1 flex justify-between gap-4 text-sm">
        <span>{trip.from}</span>
        <span className="text-right">{trip.to ?? t("drc")}</span>
      </div>
    </div>
  );
}
