import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/card";

/** Gabarit commun des pages 404 et 500 : message clair, sans détail technique. */
export function ErrorPanel({
  code,
  title,
  body,
  actions,
}: {
  code: string;
  title: string;
  body: string;
  actions: ReactNode;
}) {
  return (
    <section className="dark relative bg-navy-900 text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.09]" />
      <div className="relative mx-auto flex min-h-[60vh] max-w-[1240px] flex-col justify-center px-5 py-20 sm:px-8">
        <Eyebrow>{code}</Eyebrow>
        <h1 className="mt-4 text-[clamp(30px,4vw,48px)] leading-tight font-normal">{title}</h1>
        <p className="mt-4 max-w-lg text-fg-soft">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
      </div>
    </section>
  );
}
