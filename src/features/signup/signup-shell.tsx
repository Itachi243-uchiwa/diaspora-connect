import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Wax } from "@/features/voyage/shapes";

/**
 * Cadre des écrans d'inscription et de connexion : le formulaire, sans distraction ; à côté (grand
 * écran), une photo et ce que l'on obtient, jusqu'au bord de l'écran.
 */
export async function SignupShell({ children }: { children: ReactNode }) {
  const t = await getTranslations("Signup.aside");
  const points = t.raw("points") as string[];
  return (
    <div className="page-grid lg:-mt-[var(--header)] lg:min-h-svh">
      <div className="col-[content] mx-auto w-full max-w-[560px] py-12 lg:col-[2/8] lg:mx-0 lg:pt-[calc(var(--header)+3rem)] lg:pb-20">
        {children}
      </div>
      <aside className="relative isolate col-[9/full-end] hidden flex-col justify-end gap-10 overflow-clip flat-sky p-10 pt-[calc(var(--header)+2rem)] lg:flex xl:p-14 xl:pt-[calc(var(--header)+2rem)]">
        <Wax className="absolute -top-[10%] -right-[30%] -z-10 w-[110%] text-white opacity-25" />
        <div className="relative mx-auto aspect-square w-[min(100%,52svh)] porthole">
          <Image src="/images/diaspora-id.jpg" alt="" fill sizes="45vw" className="object-cover object-[50%_30%]" />
        </div>
        <div>
          <p className="m-0 max-w-[18ch] font-display text-[clamp(1.8rem,2.6vw,2.5rem)] leading-[1.04] font-normal tracking-[-0.02em]">
            {t("title")}
          </p>
          <ul className="m-0 mt-6 list-none p-0">
            {points.map((point) => (
              <li key={point} className="border-t border-line py-3 leading-snug">
                {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
