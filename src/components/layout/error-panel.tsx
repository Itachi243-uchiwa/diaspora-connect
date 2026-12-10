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
    <section className="bg-navy-900 text-white">
      <div className="mx-auto flex min-h-[60vh] max-w-[1180px] flex-col justify-center px-4 py-20 sm:px-7">
        <Eyebrow>{code}</Eyebrow>
        <h1 className="mt-4 text-[clamp(30px,4vw,48px)] leading-tight font-extralight">{title}</h1>
        <p className="mt-4 max-w-lg text-navy-100">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
      </div>
    </section>
  );
}
