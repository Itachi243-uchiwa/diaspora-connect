"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Link, useRouter } from "@/i18n/navigation";
import { apiPost } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { countryOptions, isCountryCode } from "./countries";
import { PasswordField } from "./password-field";
import { signupStore, type SignupDraft } from "./signup-store";

const SERVER_KEYS = [
  "EMAIL_ALREADY_REGISTERED",
  "TOO_MANY_ATTEMPTS",
  "NETWORK",
  "invalid_phone",
  "invalid_country",
  "terms_required",
] as const;
type ServerKey = (typeof SERVER_KEYS)[number];
const isServerKey = (value: string): value is ServerKey => (SERVER_KEYS as readonly string[]).includes(value);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+0-9 .()-]*$/;

type Values = SignupDraft & { password: string; terms: boolean; communications: boolean };
type Errors = Partial<Record<keyof Values | "form", string>>;

const EMPTY: Values = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  countryCode: "",
  city: "",
  intention: "",
  password: "",
  terms: false,
  communications: false,
};

// Champ du back-end -> champ du formulaire, pour afficher ses erreurs au bon endroit.
const SERVER_FIELDS: Record<string, keyof Values> = {
  email: "email",
  password: "password",
  firstName: "firstName",
  lastName: "lastName",
  phone: "phone",
  countryCode: "countryCode",
  city: "city",
  termsAccepted: "terms",
};

/**
 * FE-C01 — inscription en deux étapes courtes : qui vous êtes, puis où vous vivez. Validation à
 * la saisie (après le premier passage dans un champ), erreurs explicites, progression affichée.
 * Le pays et l'intention arrivent pré-remplis depuis l'accueil (?pays=BE&intention=business).
 */
export function SignupForm() {
  const t = useTranslations("Signup");
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<Errors>({});
  const [passwordAcceptable, setPasswordAcceptable] = useState<boolean | null>(null);
  const [sending, setSending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const countries = useMemo(() => countryOptions(locale), [locale]);

  // Reprise d'un brouillon (« corriger l'adresse ») ou pré-remplissage depuis l'accueil.
  useEffect(() => {
    const draft = signupStore.draft();
    const pays = params.get("pays");
    const intention = params.get("intention") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de sessionStorage et de l'URL, au client
    setValues((current) => ({
      ...current,
      ...(draft ?? {}),
      countryCode: draft?.countryCode || (isCountryCode(pays) ? pays.toUpperCase() : current.countryCode),
      intention: draft?.intention || intention,
    }));
  }, [params]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setServerErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };
  const blur = (key: keyof Values) => setTouched((current) => ({ ...current, [key]: true }));
  const onStrength = useCallback((acceptable: boolean) => setPasswordAcceptable(acceptable), []);

  function validate(which: 1 | 2): Errors {
    const found: Errors = {};
    if (which === 1) {
      if (!values.firstName.trim()) found.firstName = t("errors.firstName");
      if (!values.lastName.trim()) found.lastName = t("errors.lastName");
      if (!EMAIL.test(values.email.trim())) found.email = t("errors.email");
      if (values.password.length < 10) found.password = t("errors.passwordShort");
      else if (passwordAcceptable === false) found.password = t("errors.passwordWeak");
    } else {
      if (!values.countryCode) found.countryCode = t("errors.country");
      if (values.phone && !PHONE.test(values.phone)) found.phone = t("errors.phone");
      if (!values.terms) found.terms = t("errors.terms");
    }
    return found;
  }

  const live = validate(step);
  const errorFor = (key: keyof Values) => serverErrors[key] ?? (touched[key] ? live[key] : undefined);

  function focusFirstError() {
    window.requestAnimationFrame(() =>
      document.querySelector<HTMLElement>("[aria-invalid='true'], [data-invalid='true']")?.focus(),
    );
  }

  function next(event: FormEvent) {
    event.preventDefault();
    const found = validate(1);
    setTouched({ firstName: true, lastName: true, email: true, password: true });
    if (Object.keys(found).length > 0) return focusFirstError();
    setStep(2);
    window.requestAnimationFrame(() => heading.current?.focus());
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = validate(2);
    setTouched((current) => ({ ...current, countryCode: true, phone: true, terms: true }));
    if (Object.keys(found).length > 0) return focusFirstError();

    setSending(true);
    const draft: SignupDraft = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      countryCode: values.countryCode,
      city: values.city.trim(),
      intention: values.intention,
    };
    const result = await apiPost(
      "/v1/registrations",
      {
        email: draft.email,
        password: values.password,
        firstName: draft.firstName,
        lastName: draft.lastName,
        phone: draft.phone || null,
        countryCode: draft.countryCode,
        city: draft.city || null,
        termsAccepted: values.terms,
        communicationsAccepted: values.communications,
      },
      locale,
    );
    setSending(false);

    if (result.ok) {
      signupStore.saveDraft(draft);
      signupStore.setPendingEmail(draft.email);
      signupStore.setIntention(draft.intention);
      router.push("/inscription/verification");
      return;
    }

    const { code, details } = result.error;
    const mapped: Errors = {};
    for (const detail of details) {
      const field = detail.field ? SERVER_FIELDS[detail.field] : undefined;
      if (field) mapped[field] = isServerKey(detail.issue) ? t(`server.${detail.issue}`) : t("errors.invalid");
    }
    if (code === "EMAIL_ALREADY_REGISTERED") mapped.email = t("server.EMAIL_ALREADY_REGISTERED");
    else if (code === "PASSWORD_TOO_WEAK") mapped.password = t("errors.passwordWeak");
    else if (code === "UNKNOWN_COUNTRY") mapped.countryCode = t("errors.country");
    else if (code === "CONSENT_REQUIRED") mapped.terms = t("errors.terms");
    else if (Object.keys(mapped).length === 0)
      mapped.form = isServerKey(code) ? t(`server.${code}`) : t("server.generic");

    setServerErrors(mapped);
    // Une erreur des champs de l'étape 1 y ramène.
    if (mapped.email || mapped.password || mapped.firstName || mapped.lastName) setStep(1);
    focusFirstError();
  }

  return (
    <div>
      <ol aria-label={t("progressLabel")} className="m-0 flex list-none gap-3 p-0">
        {[1, 2].map((index) => (
          <li key={index} className="flex-1">
            <span
              className={cn(
                "block h-1 rounded-full transition-colors duration-500",
                step >= index ? "bg-sun" : "bg-line",
              )}
            />
            <span className={cn("mt-2 block text-xs", step === index ? "text-fg" : "text-fg-soft")}>
              <span className="sr-only">{step > index ? t("stepDone") : step === index ? t("stepCurrent") : ""} </span>
              {index === 1 ? t("steps.1") : t("steps.2")}
            </span>
          </li>
        ))}
      </ol>

      <h1 ref={heading} tabIndex={-1} className="mt-10 text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1] outline-none">
        {step === 1 ? t("title1") : t("title2")}
      </h1>
      <p className="mt-3 text-fg-soft">{t("stepOf", { step, total: 2 })}</p>

      {serverErrors.form ? (
        <p role="alert" className="mt-6 rounded-card bg-danger-soft p-4 text-sm text-danger">
          {serverErrors.form}
        </p>
      ) : null}

      {step === 1 ? (
        <form onSubmit={next} noValidate className="mt-8 grid gap-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              name="firstName"
              autoComplete="given-name"
              label={t("fields.firstName")}
              value={values.firstName}
              onChange={(e) => set("firstName", e.target.value)}
              onBlur={() => blur("firstName")}
              error={errorFor("firstName")}
              requiredLabel={t("required")}
              required
            />
            <Field
              name="lastName"
              autoComplete="family-name"
              label={t("fields.lastName")}
              value={values.lastName}
              onChange={(e) => set("lastName", e.target.value)}
              onBlur={() => blur("lastName")}
              error={errorFor("lastName")}
              requiredLabel={t("required")}
              required
            />
          </div>
          <Field
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            label={t("fields.email")}
            hint={t("hints.email")}
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            onBlur={() => blur("email")}
            error={errorFor("email")}
            requiredLabel={t("required")}
            required
          />
          <PasswordField
            value={values.password}
            onChange={(value) => {
              set("password", value);
              blur("password");
            }}
            onStrength={onStrength}
            error={touched.password ? errorFor("password") : undefined}
          />
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Button type="submit" className="max-sm:w-full">
              {t("continue")}
            </Button>
            <p className="m-0 text-sm text-fg-soft">
              {t("haveAccount")}{" "}
              <Link href="/connexion" className="text-accent">
                {t("signIn")}
              </Link>
            </p>
          </div>
        </form>
      ) : (
        <form onSubmit={submit} noValidate className="mt-8 grid gap-6">
          <div className="grid gap-2">
            <label htmlFor="signup-country" className="text-sm font-semibold text-fg">
              {t("fields.country")}
              <span aria-hidden="true" className="ml-0.5 text-flame dark:text-accent">
                *
              </span>
            </label>
            <select
              id="signup-country"
              value={values.countryCode}
              onChange={(e) => set("countryCode", e.target.value)}
              onBlur={() => blur("countryCode")}
              required
              data-invalid={errorFor("countryCode") ? "true" : undefined}
              aria-invalid={errorFor("countryCode") ? true : undefined}
              aria-describedby={errorFor("countryCode") ? "signup-country-error" : undefined}
              className={cn(
                "rounded-card border bg-raised px-4 py-3 text-base text-fg focus:border-action focus:ring-2 focus:ring-action/30 focus:outline-none",
                errorFor("countryCode") ? "border-danger" : "border-line",
              )}
            >
              <option value="">{t("fields.countryPlaceholder")}</option>
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
            {errorFor("countryCode") ? (
              <p id="signup-country-error" className="m-0 text-sm font-medium text-danger">
                {errorFor("countryCode")}
              </p>
            ) : null}
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              name="city"
              autoComplete="address-level2"
              label={t("fields.city")}
              value={values.city}
              onChange={(e) => set("city", e.target.value)}
            />
            <Field
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              label={t("fields.phone")}
              hint={t("hints.phone")}
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              onBlur={() => blur("phone")}
              error={errorFor("phone")}
            />
          </div>

          <fieldset className="m-0 grid gap-4 border-0 p-0">
            <legend className="sr-only">{t("consents")}</legend>
            <label className="flex gap-3 text-sm leading-relaxed">
              <input
                type="checkbox"
                checked={values.terms}
                onChange={(e) => set("terms", e.target.checked)}
                data-invalid={errorFor("terms") ? "true" : undefined}
                aria-invalid={errorFor("terms") ? true : undefined}
                aria-describedby={errorFor("terms") ? "signup-terms-error" : undefined}
                className="mt-1 size-4 shrink-0 accent-action"
              />
              <span>
                {t.rich("termsLabel", {
                  terms: (chunks) => (
                    <Link href="/conditions" className="text-accent" target="_blank">
                      {chunks}
                    </Link>
                  ),
                  privacy: (chunks) => (
                    <Link href="/confidentialite" className="text-accent" target="_blank">
                      {chunks}
                    </Link>
                  ),
                })}
                <span aria-hidden="true" className="ml-0.5 text-flame dark:text-accent">
                  *
                </span>
              </span>
            </label>
            {errorFor("terms") ? (
              <p id="signup-terms-error" className="m-0 -mt-2 pl-7 text-sm font-medium text-danger">
                {errorFor("terms")}
              </p>
            ) : null}
            <label className="flex gap-3 text-sm leading-relaxed text-fg-soft">
              <input
                type="checkbox"
                checked={values.communications}
                onChange={(e) => set("communications", e.target.checked)}
                className="mt-1 size-4 shrink-0 accent-action"
              />
              <span>{t("communicationsLabel")}</span>
            </label>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" className="max-sm:w-full" disabled={sending}>
              {sending ? t("creating") : t("create")}
            </Button>
            <Button type="button" variant="quiet" onClick={() => setStep(1)}>
              {t("back")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
