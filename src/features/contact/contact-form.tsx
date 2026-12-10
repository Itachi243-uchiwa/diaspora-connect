"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Values = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

/**
 * FE-B06 — formulaire de contact, envoyé au back-end (BE-L02) qui achemine vers la boîte dédiée
 * et répond par un accusé de réception. Anti-spam sans cookie : un champ piège invisible.
 */
export function ContactForm() {
  const t = useTranslations("Contact.form");
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  function validate(values: Values): Errors {
    const found: Errors = {};
    if (values.name.length < 2) found.name = t("errors.name");
    if (!EMAIL.test(values.email)) found.email = t("errors.email");
    if (values.subject.length < 3) found.subject = t("errors.subject");
    if (values.message.length < 20) found.message = t("errors.message");
    return found;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Values = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      subject: String(data.get("subject") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
    };
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      event.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setState("sending");
    try {
      const response = API_URL
        ? await fetch(`${API_URL}/v1/contact`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...values, website: String(data.get("website") ?? "") }),
          })
        : null;
      setState(response?.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-[28px] border border-line bg-raised p-10">
        <h2 className="m-0 text-2xl font-normal">{t("sentTitle")}</h2>
        <p className="mt-4 mb-0 leading-relaxed text-fg-soft">{t("sentBody")}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative grid gap-6 rounded-[28px] border border-line bg-canvas p-8 sm:p-10"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="name" autoComplete="name" label={t("name")} error={errors.name} required />
        <Field name="email" type="email" autoComplete="email" label={t("email")} error={errors.email} required />
      </div>
      <Field name="subject" label={t("subject")} error={errors.subject} required />
      <div className="grid gap-2">
        <label htmlFor="contact-message" className="text-sm font-semibold text-fg">
          {t("message")}
          <span aria-hidden="true" className="ml-0.5 text-gold">
            *
          </span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={`rounded-card border bg-raised px-4 py-3 text-base text-fg transition focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none ${errors.message ? "border-danger" : "border-line"}`}
        />
        {errors.message ? (
          <p id="contact-message-error" className="m-0 text-sm font-medium text-danger">
            {errors.message}
          </p>
        ) : null}
      </div>
      {/* Champ piège : invisible et ignoré par les personnes, rempli par les robots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? t("sending") : t("submit")}
        </Button>
        {state === "failed" ? (
          <p role="alert" className="m-0 text-sm text-fg-soft">
            {t("failed")}
          </p>
        ) : null}
      </div>
    </form>
  );
}
