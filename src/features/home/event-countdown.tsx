"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

// Grande finale de Pitch ton projet, à Kinshasa (UTC+1).
const FINAL_DAY = Date.UTC(2026, 11, 12);

function daysUntilFinal(): number {
  const kinshasa = new Date(Date.now() + 60 * 60 * 1000);
  const today = Date.UTC(kinshasa.getUTCFullYear(), kinshasa.getUTCMonth(), kinshasa.getUTCDate());
  return Math.round((FINAL_DAY - today) / 86_400_000);
}

const subscribe = () => () => {};

/**
 * Compte à rebours jusqu'à la finale, calculé au client : la page est pré-rendue, la date
 * du jour ne peut pas y être figée. Avant hydratation, seule la date s'affiche.
 */
export function EventCountdown() {
  const t = useTranslations("Home.event");
  const days = useSyncExternalStore(subscribe, daysUntilFinal, () => null);
  if (days === null) return null;
  const label = days > 0 ? t("countdownFuture", { days }) : days === 0 ? t("countdownToday") : t("countdownPast");
  return (
    <span className="inline-flex h-9 items-center rounded-pill border border-gold/50 px-4 text-sm text-gold-soft">
      {label}
    </span>
  );
}
