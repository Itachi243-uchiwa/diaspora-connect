"use client";

import { useLocale } from "next-intl";
import { buildTrip, type Trip } from "./trip";
import type { Answer, Profile, Progress, Question } from "./types";
import { useMemberData } from "./use-member-data";

export type Choice = { code: string; label: string };
export type Orientation = { trip: Trip; completed: boolean; choices: (question: string) => Choice[] };

/** Les réponses au questionnaire, mises en mots pour les autres écrans. Nul tant qu'elles chargent. */
export function useOrientation(profile: Profile | null): Orientation | null {
  const locale = useLocale();
  const { data: questionnaire } = useMemberData<{ questions: Question[] }>("/v1/questionnaires/current", locale);
  const { data: progress } = useMemberData<Progress>("/v1/members/me/questionnaire");
  if (!profile || !questionnaire || !progress) return null;

  const { questions } = questionnaire;
  const answers = new Map<string, Answer>(progress.answers.map((answer) => [answer.question, answer]));
  const country = profile.identity.countryCode;
  return {
    completed: progress.completed,
    trip: buildTrip(
      questions,
      answers,
      new Intl.DisplayNames([locale], { type: "region" }).of(country) ?? country,
      progress.completed ? 1 : progress.answers.length / questions.length,
    ),
    choices: (code) => {
      const options = questions.find((question) => question.code === code)?.options ?? [];
      return (answers.get(code)?.options ?? []).flatMap((chosen) => options.find((o) => o.code === chosen) ?? []);
    },
  };
}
