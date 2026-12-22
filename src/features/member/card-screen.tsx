"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { TiltCard } from "@/features/voyage/tilt-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { cardPdf, cardPng } from "./card-drawing";
import { CardPreview, useCardLabels } from "./card-preview";
import { Loading } from "./loading";
import { qrPath } from "./qr";
import type { Card } from "./types";
import { useMemberData } from "./use-member-data";

/** FE-F04 — ma carte : aperçu, plein écran pour le scan, téléchargement PNG et PDF. */
export function CardScreen() {
  const t = useTranslations("Member.card");
  const format = useFormatter();
  const { data: card, failed } = useMemberData<Card>("/v1/members/me/card");
  const labels = useCardLabels(card);
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState(false);

  if (!card || !labels) return <Loading failed={failed} />;

  async function download(kind: "png" | "pdf") {
    if (!card || !labels) return;
    setError(false);
    try {
      const blob = await (kind === "png" ? cardPng : cardPdf)(card, labels);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `diaspora-id-${card.dcjId}.${kind}`;
      link.click();
      // Après le clic : certains navigateurs lisent l'adresse un peu plus tard.
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setError(true);
    }
  }

  return (
    <div>
      <h1 className="m-0 text-[clamp(2.4rem,4.4vw,4rem)] leading-[1.1]">{t("title")}</h1>
      <div className="mt-8 grid items-center gap-10 lg:mt-12 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
        <TiltCard>
          <CardPreview card={card} />
        </TiltCard>
        <div>
          <div className="grid gap-3 lg:max-w-[320px]">
            <Button type="button" onClick={() => dialog.current?.showModal()}>
              {t("fullscreen")}
            </Button>
            <Button type="button" variant="quiet" onClick={() => void download("png")}>
              {t("png")}
            </Button>
            <Button type="button" variant="quiet" onClick={() => void download("pdf")}>
              {t("pdf")}
            </Button>
          </div>
          {error ? (
            <p role="alert" className="mt-4 mb-0 text-sm text-danger">
              {t("downloadError")}
            </p>
          ) : null}
          <p className="mt-6 mb-0 max-w-[60ch] text-sm leading-relaxed text-fg-soft">
            {t("explain", { date: format.dateTime(new Date(card.qrExpiresAt), { dateStyle: "long" }) })}
          </p>
          {!card.photoRevision ? (
            <ButtonLink href="/espace/profil" variant="quiet" size="sm" className="mt-6">
              {t("addPhoto")}
            </ButtonLink>
          ) : null}
        </div>
      </div>

      {/* Toujours noir sur blanc, même en thème sombre : un QR inversé n'est pas lu par tous les lecteurs. */}
      <dialog
        ref={dialog}
        aria-label={t("fullscreen")}
        className="m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-white p-0 text-navy-900"
      >
        <div className="flex h-full flex-col items-center justify-center gap-6 p-6">
          <QrCode text={card.qrUrl} label={t("qrAlt")} />
          <p className="m-0 font-brand text-3xl font-light tracking-[0.12em] tabular-nums">{card.dcjId}</p>
          <p className="m-0 text-lg">
            {card.firstName} {card.lastName}
          </p>
          <button
            type="button"
            autoFocus
            onClick={() => dialog.current?.close()}
            className="h-12 rounded-pill bg-navy-900 px-8 font-semibold text-white"
          >
            {t("close")}
          </button>
        </div>
      </dialog>
    </div>
  );
}

function QrCode({ text, label }: { text: string; label: string }) {
  const { size, path } = useMemo(() => qrPath(text), [text]);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="aspect-square w-[min(88vw,62dvh)]"
    >
      <path d={path} fill="#000" />
    </svg>
  );
}
