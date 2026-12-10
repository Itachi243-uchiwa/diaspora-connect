"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Outcome = "pending" | "allowed" | "denied";

/** Données du profil de démonstration, transmises seulement si le visiteur les autorise. */
const REQUIRED = ["name", "picture", "assurance"] as const;

/**
 * L'écran d'autorisation (FE-E01, FE-E02) montré tel qu'il sera, et manipulable : le visiteur
 * coche, autorise ou refuse, et voit exactement ce que le service reçoit. Une démonstration,
 * pas un formulaire : rien ne part nulle part.
 */
export function ConsentDemo() {
  const t = useTranslations("Home.trust.demo");
  const [shareEmail, setShareEmail] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>("pending");
  const emailId = useId();

  return (
    <figure className="m-0">
      <div className="relative overflow-hidden rounded-card bg-raised text-fg shadow-[0_40px_80px_-40px_rgb(4_12_34/0.7)] ring-1 ring-line">
        {/* Barre de fenêtre : on regarde un vrai écran, pas une illustration. */}
        <div className="flex items-center gap-3 border-b border-line px-5 py-3 text-xs text-fg-soft">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
          </span>
          <span className="truncate font-mono">{t("address")}</span>
        </div>

        <div className="p-6 sm:p-8" aria-live="polite">
          {outcome === "pending" ? (
            <>
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-12 shrink-0 place-items-center rounded-2xl bg-sunken font-display text-lg text-accent"
                >
                  {t("appInitial")}
                </span>
                <p className="m-0 text-[15px] leading-snug">
                  <strong className="font-semibold">{t("app")}</strong> {t("asks")}
                </p>
              </div>

              <p className="m-0 mt-6 text-xs font-semibold tracking-wide text-fg-soft uppercase">{t("required")}</p>
              <ul className="m-0 mt-3 list-none space-y-2.5 p-0">
                {REQUIRED.map((key) => (
                  <li key={key} className="flex items-center gap-3 text-[15px]">
                    <Check />
                    {t(`scopes.${key}`)}
                  </li>
                ))}
              </ul>

              <p className="m-0 mt-6 text-xs font-semibold tracking-wide text-fg-soft uppercase">{t("optional")}</p>
              <label htmlFor={emailId} className="mt-3 flex cursor-pointer items-center gap-3 text-[15px]">
                <input
                  id={emailId}
                  type="checkbox"
                  checked={shareEmail}
                  onChange={(event) => setShareEmail(event.target.checked)}
                  className="size-[18px] accent-gold"
                />
                {t("scopes.email")}
              </label>

              {/* Refuser et Autoriser également visibles : exigence de FE-E01. */}
              <div className="mt-8 grid grid-cols-2 gap-3">
                <Button variant="quiet" onClick={() => setOutcome("denied")}>
                  {t("deny")}
                </Button>
                <Button variant="quiet" onClick={() => setOutcome("allowed")}>
                  {t("allow")}
                </Button>
              </div>
            </>
          ) : (
            <Result outcome={outcome} shareEmail={shareEmail} onReset={() => setOutcome("pending")} />
          )}
        </div>
      </div>
      <figcaption className="mt-5 flex items-center gap-3 text-sm text-fg-soft">
        <BrandMark size={22} />
        {t("caption")}
      </figcaption>
    </figure>
  );
}

function Result({ outcome, shareEmail, onReset }: { outcome: Outcome; shareEmail: boolean; onReset: () => void }) {
  const t = useTranslations("Home.trust.demo");
  // Ce que le service lirait réellement (claims de profile.basic, et profile.contact si coché).
  // Un claim refusé est absent, jamais présent à null : comme le fait le back-end.
  const claims: [string, string][] = [
    ["sub", '"DC-7K3Q9M"'],
    ["given_name", '"Grâce"'],
    ["family_name", '"Mbuyi"'],
    ["assurance_level", '"basic"'],
    ...(shareEmail ? ([["email", '"grace.mbuyi@exemple.be"']] as [string, string][]) : []),
  ];

  return (
    <div className="settle">
      <p className={cn("m-0 text-[15px] font-semibold", outcome === "allowed" ? "text-success" : "text-fg")}>
        {outcome === "allowed" ? t("allowedTitle") : t("deniedTitle")}
      </p>
      <p className="m-0 mt-2 text-[15px] leading-relaxed text-fg-soft">
        {outcome === "allowed" ? t("allowedBody") : t("deniedBody")}
      </p>
      {outcome === "allowed" ? (
        <pre className="m-0 mt-5 overflow-x-auto rounded-2xl bg-navy-950 p-5 font-mono text-[13px] leading-relaxed text-navy-200">
          <code>
            {"{\n"}
            {claims.map(([key, value], index) => (
              <span key={key}>
                {"  "}
                <span className="text-gold-soft">&quot;{key}&quot;</span>: {value}
                {index < claims.length - 1 ? "," : ""}
                {"\n"}
              </span>
            ))}
            {"}"}
          </code>
        </pre>
      ) : null}
      <Button variant="quiet" size="sm" className="mt-6" onClick={onReset}>
        {t("again")}
      </Button>
    </div>
  );
}

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-[18px] shrink-0 text-gold"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M4.5 10.5 8.2 14 15.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
