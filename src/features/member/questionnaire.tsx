"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { signupStore } from "@/features/signup/signup-store";
import { apiPut } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { CountryPicker } from "./country-picker";
import { Icon, iconFor, IconTile } from "@/components/ui/icons";
import { Loading } from "./loading";
import { ProvinceMap } from "./province-map";
import { buildTrip, RouteStrip, TravelPass } from "./trip";
import type { Answer, Profile, Progress, Question } from "./types";
import { goToLogin, useMemberData } from "./use-member-data";

// Au-delà, une recherche : 249 pays ne se parcourent pas en boutons.
const MAX_TILES = 40;

/** Ce que la personne avait choisi sur l'accueil (« je veux investir »), repris comme proposition. */
const INTENTION_TO_MOTIVATION: Record<string, string> = {
  business: "START_BUSINESS",
  job: "FIND_JOB",
  invest: "INVEST",
  study: "TRAIN",
  project: "SUPPORT_PROJECT",
};

function isDisplayed(question: Question, answers: Map<string, Answer>) {
  const condition = question.displayCondition;
  if (!condition) return true;
  return answers.get(condition.question)?.options.some((option) => condition.anyOf.includes(option)) ?? false;
}

/**
 * FE-O01 et FE-O02 — le questionnaire d'orientation, une question par écran. Chaque réponse part
 * aussitôt au back-end : fermer l'onglet ne perd rien, et l'on reprend à la première question sans
 * réponse. Une fois terminé, la synthèse ; « modifier » repart du début, réponses conservées.
 */
export function Questionnaire() {
  const locale = useLocale();
  const { data: questionnaire, failed: f1 } = useMemberData<{ questions: Question[] }>(
    "/v1/questionnaires/current",
    locale,
  );
  const { data: progress, setData: setProgress, failed: f2 } = useMemberData<Progress>("/v1/members/me/questionnaire");
  const { data: profile, failed: f3 } = useMemberData<Profile>("/v1/members/me/profile");
  // Question affichée ; indéfini tant que la personne n'a pas navigué : on suit alors la reprise.
  const [current, setCurrent] = useState<string | null | undefined>(undefined);
  // Sens du déplacement : l'écran suivant arrive de droite, le précédent revient de gauche.
  const [backwards, setBackwards] = useState(false);

  if (!questionnaire || !progress || !profile) return <Loading failed={f1 || f2 || f3} />;

  const answers = new Map(progress.answers.map((answer) => [answer.question, answer]));
  const displayed = questionnaire.questions.filter((question) => isDisplayed(question, answers));
  const code = current === undefined ? (progress.nextQuestion ?? null) : current;
  const index = displayed.findIndex((question) => question.code === code);

  const country = new Intl.DisplayNames([locale], { type: "region" }).of(profile.identity.countryCode);
  const trip = buildTrip(
    questionnaire.questions,
    answers,
    country ?? profile.identity.countryCode,
    index < 0 ? 1 : index / displayed.length,
  );
  const layout = (screen: ReactNode) => (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
      <div className="lg:hidden">
        <RouteStrip trip={trip} />
      </div>
      <div className="min-w-0 overflow-x-clip px-1 pb-2">{screen}</div>
      <aside className="sticky top-32 hidden lg:block">
        <TravelPass trip={trip} />
      </aside>
    </div>
  );

  if (index < 0)
    return layout(
      <Summary
        questions={displayed}
        answers={answers}
        onEdit={() => {
          setBackwards(true);
          setCurrent(displayed[0]?.code ?? null);
        }}
      />,
    );

  const question = displayed[index];
  const suggestion =
    question.code === "RESIDENCE_COUNTRY"
      ? [profile.identity.countryCode]
      : question.code === "MOTIVATIONS"
        ? [INTENTION_TO_MOTIVATION[signupStore.intention() ?? ""]].filter(Boolean)
        : [];

  return layout(
    <QuestionScreen
      key={question.code}
      backwards={backwards}
      question={question}
      position={index + 1}
      total={displayed.length}
      initial={answers.get(question.code)?.options ?? suggestion}
      onBack={
        index > 0
          ? () => {
              setBackwards(true);
              setCurrent(displayed[index - 1].code);
            }
          : undefined
      }
      onAnswered={(updated) => {
        // Les questions affichées dépendent des réponses : la suivante se cherche après mise à jour.
        const after = new Map(updated.answers.map((answer) => [answer.question, answer]));
        const next = questionnaire.questions.find(
          (candidate) => candidate.position > question.position && isDisplayed(candidate, after),
        );
        setProgress(updated);
        setBackwards(false);
        // Après la dernière question : celle qui resterait sans réponse, sinon la synthèse.
        setCurrent(next?.code ?? updated.nextQuestion ?? null);
      }}
    />,
  );
}

function QuestionScreen({
  backwards,
  question,
  position,
  total,
  initial,
  onBack,
  onAnswered,
}: {
  backwards: boolean;
  question: Question;
  position: number;
  total: number;
  initial: string[];
  onBack?: () => void;
  onAnswered: (progress: Progress) => void;
}) {
  const t = useTranslations("Member.questionnaire");
  const [selected, setSelected] = useState<string[]>(initial);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // Nouvelle question, nouvel écran : le lecteur d'écran et le clavier repartent du titre.
  useEffect(() => {
    if (position > 1) heading.current?.focus();
  }, [position]);

  const single = question.type === "SINGLE_CHOICE";
  const ranking = question.type === "RANKING";
  const asMap = single && question.code === "TARGET_PROVINCE";
  const asSearch = single && !asMap && question.options.length > MAX_TILES;
  const dense = question.options.length > 12;
  const min = Math.max(1, question.minChoices);
  const ready = selected.length >= min && selected.length <= question.maxChoices;

  async function send(payload: { options: string[] } | { skipped: true }) {
    setSending(true);
    setFailed(false);
    const result = await apiPut<Progress>(`/v1/members/me/questionnaire/answers/${question.code}`, payload);
    setSending(false);
    if (result.ok) onAnswered(result.data);
    else if (result.error.status === 401) goToLogin();
    else setFailed(true);
  }

  function choose(code: string) {
    if (single) {
      // Un choix unique répond et avance : un geste par question.
      setSelected([code]);
      void send({ options: [code] });
      return;
    }
    setSelected((now) =>
      now.includes(code)
        ? now.filter((item) => item !== code)
        : now.length < question.maxChoices
          ? [...now, code]
          : now,
    );
  }

  const full = !single && selected.length >= question.maxChoices;

  return (
    <div className="step" style={{ "--from": backwards ? "-48px" : "48px" } as CSSProperties}>
      <p className="m-0 text-sm text-fg-soft">{t("position", { position, total })}</p>
      <div
        role="progressbar"
        aria-valuenow={position - 1}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={t("progress")}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-sun transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${((position - 1) / total) * 100}%` }}
        />
      </div>

      <h1
        ref={heading}
        tabIndex={-1}
        id="question"
        className="mt-10 mb-0 text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.12] outline-none"
      >
        {question.label}
      </h1>
      {!single ? (
        <p id="question-consigne" className="mt-3 mb-0 text-fg-soft">
          {ranking ? t("rankHint", { count: question.maxChoices }) : t("multipleHint")}
        </p>
      ) : null}

      <div className="mt-8">
        {asMap ? (
          <ProvinceMap options={question.options} value={selected[0]} onChange={(code) => setSelected([code])} />
        ) : asSearch ? (
          <CountryPicker options={question.options} value={selected[0]} onChange={(code) => setSelected([code])} />
        ) : (
          <div
            role="group"
            aria-labelledby="question"
            aria-describedby={single ? undefined : "question-consigne"}
            className={cn("grid grid-cols-2 gap-3", dense && "xl:grid-cols-3")}
          >
            {question.options.map((option, index) => {
              const rank = selected.indexOf(option.code);
              const active = rank >= 0;
              return (
                <button
                  key={option.code}
                  type="button"
                  aria-pressed={active}
                  disabled={sending || (full && !active)}
                  onClick={() => choose(option.code)}
                  style={{ "--delay": `${index * 30}ms` } as CSSProperties}
                  className={cn(
                    "group relative flex items-center gap-4 rounded-card border text-left transition-colors duration-300 max-sm:flex-col max-sm:justify-center max-sm:gap-2 max-sm:text-center",
                    dense ? "min-h-16 px-3 py-2 text-sm" : "min-h-20 px-4 py-3 text-base",
                    active ? "border-action bg-sun/30" : "border-line bg-raised hover:border-action",
                    "disabled:opacity-50",
                  )}
                >
                  <IconTile active={active}>
                    <Icon name={iconFor(option.code)} className="size-[22px]" />
                  </IconTile>
                  <span className="sm:flex-1">{option.label}</span>
                  {active ? (
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-full bg-sun text-sm font-semibold text-navy-950 max-sm:absolute max-sm:top-2 max-sm:right-2 max-sm:size-6"
                      aria-label={ranking ? t("rank", { rank: rank + 1 }) : undefined}
                      aria-hidden={ranking ? undefined : true}
                    >
                      {ranking ? rank + 1 : <Icon name="check" className="size-4" />}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {failed ? (
        <p role="alert" className="mt-6 mb-0 rounded-card bg-danger-soft p-4 text-sm text-danger">
          {t("error")}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-3 max-sm:sticky max-sm:bottom-0 max-sm:z-20 max-sm:-mx-5 max-sm:flex-nowrap max-sm:gap-1.5 max-sm:border-t max-sm:border-line max-sm:bg-canvas/95 max-sm:px-5 max-sm:py-3 max-sm:backdrop-blur-xl">
        {!single || asMap || asSearch || selected.length > 0 ? (
          <Button
            type="button"
            className="max-sm:order-last max-sm:ml-auto max-sm:px-5"
            disabled={!ready || sending}
            onClick={() => void send({ options: selected })}
          >
            {sending ? t("saving") : t("continue")}
          </Button>
        ) : null}
        {onBack ? (
          <Button type="button" variant="quiet" className="max-sm:px-4" disabled={sending} onClick={onBack}>
            <span className="sm:hidden">{t("backShort")}</span>
            <span className="max-sm:hidden">{t("back")}</span>
          </Button>
        ) : null}
        {!question.required ? (
          <button
            type="button"
            disabled={sending}
            onClick={() => void send({ skipped: true })}
            className="px-1.5 py-2 text-sm text-fg-soft underline underline-offset-4 hover:text-fg disabled:opacity-50 sm:px-3"
          >
            <span className="sm:hidden">{t("skipShort")}</span>
            <span className="max-sm:hidden">{t("skip")}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** FE-O02 — les trois services demandés, ce qui va se passer, et le chemin pour changer d'avis. */
function Summary({
  questions,
  answers,
  onEdit,
}: {
  questions: Question[];
  answers: Map<string, Answer>;
  onEdit: () => void;
}) {
  const t = useTranslations("Member.questionnaire");
  const services = useMemo(() => {
    const labels = new Map(
      questions.find((question) => question.code === "PRIORITY_SERVICES")?.options.map((o) => [o.code, o.label]),
    );
    return (answers.get("PRIORITY_SERVICES")?.options ?? []).map((code) => ({ code, label: labels.get(code) ?? code }));
  }, [questions, answers]);
  const refused = answers.get("LAUNCH_ALERTS")?.options.includes("NO") ?? false;

  return (
    <div>
      <h1 className="m-0 text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("doneTitle")}</h1>
      {services.length > 0 ? (
        <>
          <p className="mt-4 mb-0 text-lg text-fg-soft">{t("servicesIntro")}</p>
          <ol className="m-0 mt-6 grid list-none grid-cols-[minmax(0,1fr)] gap-3 p-0">
            {services.map((service, index) => (
              <li
                key={service.code}
                style={{ "--delay": `${200 + index * 140}ms` } as CSSProperties}
                className="flex items-center gap-4 rounded-card border border-line bg-raised px-4 py-4 sm:px-5 sm:text-lg"
              >
                <span className="font-display text-2xl font-normal text-accent tabular-nums">{index + 1}</span>
                <IconTile active>
                  <Icon name={iconFor(service.code)} className="size-[22px]" />
                </IconTile>
                <span className="min-w-0 flex-1">{service.label}</span>
                <span className="rounded-pill bg-sun px-3 py-1 text-center text-xs text-navy-900 max-sm:max-w-24">
                  {t("soon")}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 mb-0 leading-relaxed text-fg-soft">{refused ? t("alertsOff") : t("alertsOn")}</p>
        </>
      ) : (
        <p className="mt-4 mb-0 text-lg text-fg-soft">{t("noServices")}</p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/espace/profil">{t("toProfile")}</ButtonLink>
        <Button type="button" variant="quiet" onClick={onEdit}>
          {t("edit")}
        </Button>
      </div>
    </div>
  );
}
