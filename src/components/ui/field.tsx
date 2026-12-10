import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type FieldProps = ComponentProps<"input"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Texte lu après le libellé d'un champ obligatoire, déjà traduit par l'appelant. */
  requiredLabel?: string;
};

/**
 * Champ de formulaire accessible : libellé associé, aide et erreur reliées par
 * aria-describedby, état invalide annoncé.
 */
export function Field({ label, hint, error, requiredLabel, id, className, required, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
        {required && requiredLabel ? <span className="sr-only"> ({requiredLabel})</span> : null}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-gold">
            *
          </span>
        ) : null}
      </label>
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "rounded-card border bg-white px-4 py-3 text-base text-ink placeholder:text-ink-soft/60",
          "transition focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none",
          error ? "border-danger" : "border-rule",
          className,
        )}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-sm text-ink-soft">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
