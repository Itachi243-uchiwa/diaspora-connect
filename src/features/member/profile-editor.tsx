"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { countryOptions } from "@/features/signup/countries";
import { apiPatch } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { Icon, iconFor, Losange, type IconName } from "@/components/ui/icons";
import { Loading } from "./loading";
import { PhotoEditor } from "./photo-editor";
import { photoUrl, type Profile, type ProfileItem } from "./types";
import { goToLogin, useMemberData } from "./use-member-data";
import { useOrientation } from "./use-orientation";
import { Weave } from "./weave";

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

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <aside className="lg:sticky lg:top-28 lg:order-last">
          <Portrait
            profile={profile}
            country={countries.find(({ code }) => code === identity.countryCode)?.name}
            languages={languages.items}
          />
        </aside>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8">
          <Panel icon="camera" title={t("photo.title")} missing={missing("PHOTO")}>
            <PhotoEditor profile={profile} onChange={setData} />
          </Panel>

          <Section
            icon="person"
            title={t("identity.title")}
            missing={[]}
            onSaved={setData}
            read={text("firstName", "lastName")}
          >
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
            icon="pin"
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
            icon="pen"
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
                  <div className="flex flex-wrap gap-3">
                    {languages.items.map((language) => (
                      <label
                        key={language.code}
                        className="group flex h-11 cursor-pointer items-center gap-2 rounded-pill border border-line px-4 text-sm transition-colors duration-300 hover:border-gold has-checked:border-gold has-checked:bg-gold has-checked:text-navy-950 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold"
                      >
                        <input
                          type="checkbox"
                          name="languages"
                          value={language.code}
                          defaultChecked={presentation.languages.includes(language.code)}
                          className="sr-only"
                        />
                        <Icon name="check" className="hidden size-4 group-has-checked:block" />
                        {language.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}
          </Section>

          <Panel icon="compass" title={t("goals.title")} missing={missing("MOTIVATIONS", "SECTOR")}>
            <Goals profile={profile} />
            <ButtonLink href="/espace/questionnaire" variant="quiet" className="w-fit">
              {t("goals.edit")}
            </ButtonLink>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/** Lit des champs texte ; une chaîne vide efface un champ facultatif côté API. */
const text =
  (...names: string[]) =>
  (form: FormData): Record<string, unknown> =>
    Object.fromEntries(names.map((name) => [name, String(form.get(name) ?? "").trim()]));

/** Le profil tel qu'il est enregistré : chaque section sauvegardée s'y reflète aussitôt. */
function Portrait({
  profile,
  country,
  languages,
}: {
  profile: Profile;
  country?: string;
  languages: { code: string; label: string }[];
}) {
  const { identity, presentation, completeness, photoRevision } = profile;
  const place = [identity.city, country].filter(Boolean).join(", ");
  const spoken = languages
    .filter(({ code }) => presentation.languages.includes(code))
    .map(({ label }) => label)
    .join(", ");
  return (
    <div className="dark relative overflow-hidden rounded-[30px] bg-navy-900 p-7 text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.09]" />
      <div className="relative">
        <div className="flex items-center gap-5 lg:block">
          {photoRevision ? (
            // eslint-disable-next-line @next/next/no-img-element -- image privée : ni optimiseur, ni cache partagé
            <img
              key={photoRevision}
              src={photoUrl("medium", photoRevision)}
              alt=""
              className="size-24 tile-in rounded-[28px] object-cover lg:size-36"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-24 shrink-0 place-items-center rounded-[28px] bg-navy-700 font-display text-4xl text-gold-soft lg:size-36 lg:text-5xl"
            >
              {[...identity.firstName][0]}
              {[...identity.lastName][0]}
            </span>
          )}
          <div className="min-w-0 lg:mt-6">
            <p className="m-0 font-display text-2xl leading-tight break-words">
              {identity.firstName} {identity.lastName}
            </p>
            {presentation.headline ? (
              <p className="mt-1 mb-0 text-sm break-words text-navy-200">{presentation.headline}</p>
            ) : null}
          </div>
        </div>
        <ul className="m-0 mt-6 grid list-none gap-3 p-0 text-sm">
          {place ? (
            <li className="flex items-start gap-3">
              <Icon name="pin" className="size-5 text-gold-soft" />
              {place}
            </li>
          ) : null}
          {spoken ? (
            <li className="flex items-start gap-3">
              <Icon name="chat" className="size-5 text-gold-soft" />
              {spoken}
            </li>
          ) : null}
        </ul>
        <div className="mt-7">
          <Weave items={completeness.items} />
        </div>
      </div>
    </div>
  );
}

/** Ce que la personne a répondu au questionnaire ; sinon, ce qu'il permet de dire. */
function Goals({ profile }: { profile: Profile }) {
  const t = useTranslations("Member.profile.goals");
  const orientation = useOrientation(profile);
  const chosen = orientation
    ? ["MOTIVATIONS", "SECTOR", "TARGET_PROVINCE", "TIMEFRAME"].flatMap((question) =>
        orientation.choices(question).map((choice) => ({ ...choice, question })),
      )
    : [];
  if (chosen.length === 0) return <p className="m-0 leading-relaxed text-fg-soft">{t("body")}</p>;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
      {chosen.map(({ question, code, label }) => (
        <li key={question + code} className="flex items-center gap-2 rounded-pill bg-gold/15 py-2 pr-4 pl-3 text-sm">
          <Icon name={question === "TARGET_PROVINCE" ? "pin" : iconFor(code)} className="size-[18px] text-accent" />
          {label}
        </li>
      ))}
    </ul>
  );
}

function Panel({
  icon,
  title,
  missing,
  children,
}: {
  icon: IconName;
  title: string;
  missing: ProfileItem[];
  children: ReactNode;
}) {
  const t = useTranslations("Member");
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="grid grid-cols-[minmax(0,1fr)] gap-6 rounded-[22px] border border-line bg-raised p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Losange active={missing.length === 0}>
            <Icon name={icon} className="size-[22px]" />
          </Losange>
          <h2 id={id} className="m-0 text-2xl">
            {title}
          </h2>
        </div>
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
  icon,
  title,
  missing,
  onSaved,
  read,
  children,
}: {
  icon: IconName;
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
    <Panel icon={icon} title={title} missing={missing}>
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
            className={cn(
              "m-0 flex items-center gap-2 text-sm",
              state === "saved" ? "text-success dark:text-fg" : "text-danger",
            )}
          >
            {state === "saved" ? <Icon name="check" className="size-5 tile-in" /> : null}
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
