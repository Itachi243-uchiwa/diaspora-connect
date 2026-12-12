import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Ouverture d'une page intérieure : un titre, une phrase, et au besoin une image. La montée depuis le
 * masque reprend celle de l'accueil, en plus court.
 */
export function PageIntro({
  kicker,
  title,
  lead,
  visual,
}: {
  kicker?: string;
  title: string;
  lead: string;
  /** Image de droite, sur grand écran : elle montre le sujet de la page. */
  visual?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "container-page pt-9 pb-10 lg:pt-20 lg:pb-20",
        visual ? "grid items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16" : undefined,
      )}
    >
      <div>
        {kicker ? <p className="m-0 mb-5 settle text-sm text-accent">{kicker}</p> : null}
        <h1 className="m-0 max-w-[20ch] overflow-hidden pb-[0.08em] text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.05] font-normal">
          <span className="block rise" style={{ "--delay": "120ms" } as React.CSSProperties}>
            {title}
          </span>
        </h1>
        <p
          className="mt-5 max-w-[58ch] settle text-[17px] leading-relaxed text-fg-soft lg:mt-8"
          style={{ "--delay": "380ms" } as React.CSSProperties}
        >
          {lead}
        </p>
      </div>
      {visual ? <div className="w-full max-lg:mx-auto max-lg:max-w-[340px]">{visual}</div> : null}
    </section>
  );
}
