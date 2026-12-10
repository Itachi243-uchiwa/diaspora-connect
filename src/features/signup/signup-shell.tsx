import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { DrcSash } from "@/components/brand/drc-flag";
import { BrandMark } from "@/components/layout/brand-mark";

/**
 * Cadre des écrans d'inscription : le formulaire à droite, sans distraction ; à gauche (grand
 * écran), un panneau de nuit qui rappelle ce que l'on obtient et ce que l'on ne donne pas.
 */
export async function SignupShell({ children }: { children: ReactNode }) {
  const t = await getTranslations("Signup.aside");
  const points = t.raw("points") as string[];
  return (
    <div className="container-page grid gap-12 py-12 lg:grid-cols-[0.85fr_1fr] lg:gap-20 lg:py-20">
      <aside className="dark relative hidden overflow-hidden rounded-[28px] bg-navy-950 p-10 text-fg lg:block lg:min-h-[640px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-kuba opacity-[0.05]" />
        <DrcSash className="pointer-events-none absolute -right-16 -bottom-16 size-[300px]" />
        <div className="relative">
          <BrandMark size={56} tone="dark" />
          <p className="mt-10 mb-0 max-w-[18ch] font-display text-[2rem] leading-[1.15]">{t("title")}</p>
        </div>
        <ul className="relative m-0 mt-10 grid max-w-[34ch] list-none gap-5 p-0">
          {points.map((point) => (
            <li key={point} className="grid grid-cols-[1rem_1fr] gap-3 text-[15px] leading-relaxed text-fg-soft">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-1.5 size-2.5 text-gold">
                <path d="M10 0 20 10 10 20 0 10Z" fill="currentColor" />
              </svg>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </aside>
      <div className="mx-auto w-full max-w-[560px] lg:mx-0 lg:py-6">{children}</div>
    </div>
  );
}
