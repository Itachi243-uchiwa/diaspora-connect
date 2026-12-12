"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/cn";
import { CARD_HEIGHT, CARD_WIDTH, drawCard, type CardLabels } from "./card-drawing";
import type { Card } from "./types";

export function useCardLabels(card: Card | null): CardLabels | null {
  const t = useTranslations("Member.card");
  const locale = useLocale();
  const format = useFormatter();
  return useMemo(() => {
    if (!card) return null;
    return {
      idLabel: t("idLabel"),
      country: new Intl.DisplayNames([locale], { type: "region" }).of(card.countryCode) ?? card.countryCode,
      since: t("since", { date: format.dateTime(new Date(card.memberSince), { month: "long", year: "numeric" }) }),
    };
  }, [card, t, locale, format]);
}

/** Aperçu de la carte : exactement l'image que l'on télécharge. */
export function CardPreview({ card, className }: { card: Card; className?: string }) {
  const t = useTranslations("Member.card");
  const labels = useCardLabels(card);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvas.current && labels) void drawCard(canvas.current, card, labels);
  }, [card, labels]);

  return (
    <canvas
      ref={canvas}
      width={CARD_WIDTH}
      height={CARD_HEIGHT}
      role="img"
      aria-label={t("alt", {
        name: `${card.firstName} ${card.lastName}`,
        id: card.dcjId,
        country: labels?.country ?? "",
      })}
      className={cn("block h-auto w-full drop-shadow-[0_24px_40px_rgb(4_12_34/0.35)]", className)}
    />
  );
}
