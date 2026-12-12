"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { countryOptions } from "@/features/signup/countries";
import { apiPatch } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { Loading } from "./loading";
import { PhotoEditor } from "./photo-editor";
import type { Profile, ProfileItem } from "./types";
import { goToLogin, useMemberData } from "./use-member-data";

const CONTROL =
  "rounded-card border border-line bg-raised px-4 py-3 text-base text-fg focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none";

/**
 * FE-F02 — le profil, section par section. Chacune s'enregistre seule ; en cas d'échec, la saisie
 * reste dans le formulaire et un nouvel essai suffit.
 */
export function ProfileEditor() {
  const t = useTranslations("Member.profile");
  const locale = useLocale();
  const { data: profile, setData, failed } = useMemberData<Profile>("/v1/members/me/profile");
  const { data: languages, failed: languagesFailed } = useMemberData<{ items: { code: string; label: string }[] }>(
    "/v1/referentials/languages",
    locale,
  );
  const countries = useMemo(() => countryOptions(locale), [locale]);

  if (!profile || !languages) return <Loading failed={failed || languagesFailed} />;

  const { identity, presentation, completeness } = profile;
  const missing = (...items: ProfileItem[]) => items.filter((item) => completeness.missing.includes(item));

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="m-0 text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.1]">{t("title")}</h1>
        <p className="m-0 text-sm text-fg-soft" role="status">
          {t("score", { score: completeness.score })}
        </p>
      </div>

      <div className="mt-10 grid gap-8">
        <Panel title={t("photo.title")} missing={missing("PHOTO")}>
          <PhotoEditor profile={profile} onChange={setData} />
        </Panel>

        <Section title={t("identity.title")} missing={[]} onSaved={setData} read={text("firstName", "lastName")}>
          {(error) => (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field
                  name="firstName"
                  autoComplete="given-name"
                  label={t("identity.firstName")}
                  defaultValue={identity.firstName}
                  maxLength={80}
                  error={error("firstName")}
                  required
                />
                <Field
                  name="lastName"
                  autoComplete="family-name"
                  label={t("identity.lastName")}
                  defaultValue={identity.lastName}
                  maxLength={80}
                  error={error("lastName")}
                  required
                />
              </div>
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                <dt className="text-fg-soft">{t("identity.id")}</dt>
                <dd className="m-0 tabular-nums">{identity.dcjId}</dd>
                <dt className="text-fg-soft">{t("identity.email")}</dt>
                <dd className="m-0 break-all">{identity.email}</dd>
              </dl>
            </>
          )}
        </Section>

        <Section
          title={t("contact.title")}
          missing={missing("CITY", "PHONE")}
          onSaved={setData}
          read={text("countryCode", "city", "phone", "locale")}
        >
          {(error) => (
            <div className="grid gap-6 sm:grid-cols-2">
              <Select name="countryCode" label={t("contact.country")} defaultValue={identity.countryCode}>
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </Select>
              <Field
                name="city"
                autoComplete="address-level2"
                label={t("contact.city")}
                defaultValue={identity.city ?? ""}
                maxLength={120}
                error={error("city")}
              />
              <Field
                name="phone"
                type="tel"
                autoComplete="tel"
                label={t("contact.phone")}
                hint={t("contact.phoneHint")}
                defaultValue={identity.phone ?? ""}
                maxLength={32}
                error={error("phone")}
              />
              <Select name="locale" label={t("contact.locale")} defaultValue={identity.locale}>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </Select>
            </div>
          )}
        </Section>

        <Section
          title={t("presentation.title")}
          missing={missing("HEADLINE", "BIO", "LANGUAGES")}
          onSaved={setData}
          read={(form) => ({
            ...text("headline", "bio")(form),
            languages: form.getAll("languages").map(String),
          })}
        >
          {(error) => (
            <>
              <Field
                name="headline"
                label={t("presentation.headline")}
                hint={t("presentation.headlineHint")}
                defaultValue={presentation.headline ?? ""}
                maxLength={120}
                error={error("headline")}
              />
              <Bio defaultValue={presentation.bio ?? ""} />
              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-3 p-0 text-sm font-semibold">{t("presentation.languages")}</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {languages.items.map((language) => (
                    <label key={language.code} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="languages"
                        value={language.code}
                        defaultChecked={presentation.languages.includes(language.code)}
                        className="size-4 accent-[var(--color-gold)]"
                      />
                      {language.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
        </Section>

        <Panel title={t("goals.title")} missing={missing("MOTIVATIONS", "SECTOR")}>
          <p className="m-0 leading-relaxed text-fg-soft">{t("goals.body")}</p>
          <ButtonLink href="/espace/questionnaire" variant="quiet" className="w-fit">
            {t("goals.edit")}
          </ButtonLink>
        </Panel>
      </div>
    </div>
  );
}

/** Lit des champs texte ; une chaîne vide efface un champ facultatif côté API. */
const text =
  (...names: string[]) =>
  (form: FormData): Record<string, unknown> =>
    Object.fromEntries(names.map((name) => [name, String(form.get(name) ?? "").trim()]));

function Panel({ title, missing, children }: { title: string; missing: ProfileItem[]; children: ReactNode }) {
  const t = useTranslations("Member");
  const id = useId();
  return (
    <section aria-labelledby={id} className="grid gap-6 rounded-[22px] border border-line bg-raised p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="m-0 text-xl">
          {title}
        </h2>
        {missing.length > 0 ? (
          <p className="m-0 text-sm text-accent">
            {t("profile.missing", { items: missing.map((item) => t(`completeness.items.${item}`)).join(", ") })}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function Section({
  title,
  missing,
  onSaved,
  read,
  children,
}: {
  title: string;
  missing: ProfileItem[];
  onSaved: (profile: Profile) => void;
  read: (form: FormData) => Record<string, unknown>;
  children: (error: (field: string) => string | undefined) => ReactNode;
}) {
  const t = useTranslations("Member.profile");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "invalid" | "failed">("idle");
  const [invalid, setInvalid] = useState<string[]>([]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = read(new FormData(form));
    const empty = ["firstName", "lastName"].filter((field) => values[field] === "");
    if (empty.length > 0) {
      setInvalid(empty);
      setState("invalid");
      return;
    }
    setState("saving");
    setInvalid([]);
    const result = await apiPatch<Profile>("/v1/members/me/profile", values);
    if (result.ok) {
      setState("saved");
      onSaved(result.data);
    } else if (result.error.status === 401) goToLogin();
    else {
      setInvalid(result.error.details.flatMap((detail) => (detail.field ? [detail.field] : [])));
      setState(result.error.status === 400 ? "invalid" : "failed");
    }
  }

  return (
    <Panel title={title} missing={missing}>
      <form
        onSubmit={submit}
        onChange={() => setState((now) => (now === "saving" ? now : "idle"))}
        noValidate
        className="grid gap-6"
      >
        {children((field) =>
          invalid.includes(field) ? t(`errors.${field === "phone" ? "phone" : "invalid"}`) : undefined,
        )}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="sm" disabled={state === "saving"}>
            {state === "saving" ? t("saving") : t("save")}
          </Button>
          <p
            role="status"
            className={cn("m-0 text-sm", state === "saved" ? "text-success dark:text-fg" : "text-danger")}
          >
            {state === "saved" || state === "invalid" || state === "failed" ? t(`state.${state}`) : ""}
          </p>
        </div>
      </form>
    </Panel>
  );
}

function Select({
  name,
  label,
  defaultValue,
  children,
}: {
  name: string;
  label: string;
  defaultValue: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <select id={id} name={name} defaultValue={defaultValue} className={CONTROL}>
        {children}
      </select>
    </div>
  );
}

function Bio({ defaultValue }: { defaultValue: string }) {
  const t = useTranslations("Member.profile.presentation");
  const id = useId();
  const [length, setLength] = useState(defaultValue.length);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {t("bio")}
      </label>
      <textarea
        id={id}
        name="bio"
        rows={4}
        maxLength={600}
        defaultValue={defaultValue}
        onChange={(event) => setLength(event.target.value.length)}
        aria-describedby={`${id}-count`}
        className={CONTROL}
      />
      <p id={`${id}-count`} className="m-0 text-sm text-fg-soft tabular-nums">
        {t("bioCount", { count: length })}
      </p>
    </div>
  );
}
