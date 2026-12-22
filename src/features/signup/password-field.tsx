"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { apiPost } from "@/lib/api/client";
import { cn } from "@/lib/cn";

type Strength = { score: number; acceptable: boolean; issues: string[]; minLength: number };

const MIN_LENGTH = 10;

/**
 * FE-C02 — mot de passe : règles affichées avant la saisie, indicateur en temps réel calculé
 * par le back-end (BE-B02, mots de passe compromis compris), affichage du texte possible.
 */
export function PasswordField({
  value,
  onChange,
  error,
  onStrength,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  onStrength?: (acceptable: boolean) => void;
}) {
  const t = useTranslations("Signup.password");
  const id = useId();
  const [visible, setVisible] = useState(false);
  const [strength, setStrength] = useState<Strength | null>(null);

  useEffect(() => {
    if (value.length === 0) return;
    const timer = window.setTimeout(async () => {
      const result = await apiPost<Strength>("/v1/passwords/strength", { password: value });
      if (result.ok) {
        setStrength(result.data);
        onStrength?.(result.data.acceptable);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [value, onStrength]);

  const shown = value.length > 0 ? strength : null;
  const score = shown?.score ?? 0;
  const issue = shown?.issues[0];
  const levels = ["weak", "weak", "fair", "good", "strong"] as const;

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-fg">
        {t("label")}
        <span aria-hidden="true" className="ml-0.5 text-flame dark:text-accent">
          *
        </span>
      </label>
      <p id={`${id}-rules`} className="m-0 text-sm text-fg-soft">
        {t("rules", { min: MIN_LENGTH })}
      </p>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-rules ${id}-meter${error ? ` ${id}-error` : ""}`}
          className={cn(
            "w-full rounded-card border bg-raised px-4 py-3 pr-28 text-base text-fg transition focus:border-action focus:ring-2 focus:ring-action/30 focus:outline-none",
            error ? "border-danger" : "border-line",
          )}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-pressed={visible}
          className="absolute inset-y-1.5 right-1.5 rounded-pill px-3 text-sm font-semibold text-fg-soft hover:text-fg"
        >
          {visible ? t("hide") : t("show")}
        </button>
      </div>

      <div id={`${id}-meter`} aria-live="polite" className="grid gap-2">
        <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={cn(
                "h-1 rounded-full transition-colors duration-500",
                shown && score >= step
                  ? score <= 1
                    ? "bg-danger"
                    : score === 2
                      ? "bg-warning"
                      : "bg-success"
                  : "bg-line",
              )}
            />
          ))}
        </div>
        {shown ? (
          <p className={cn("m-0 text-sm", shown.acceptable ? "text-fg-soft" : "text-danger")}>
            {issue
              ? t(`issues.${issue === "breached" || issue === "too_long" ? issue : "too_short"}`, { min: MIN_LENGTH })
              : t(`levels.${levels[score]}`)}
          </p>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className="m-0 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
