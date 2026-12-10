import type { ReactNode } from "react";

/**
 * Ouverture d'une page intérieure : un titre, une phrase, et rien d'autre. La montée depuis le
 * masque reprend celle de l'accueil, en plus court.
 */
export function PageIntro({
  kicker,
  title,
  lead,
  children,
}: {
  kicker: string;
  title: string;
  lead: string;
  children?: ReactNode;
}) {
  return (
    <section className="container-page pt-20 pb-16 lg:pt-28 lg:pb-20">
      <p className="m-0 settle text-sm text-accent">{kicker}</p>
      <h1 className="mt-5 max-w-[20ch] overflow-hidden pb-[0.08em] text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.05] font-normal">
        <span className="block rise" style={{ "--delay": "120ms" } as React.CSSProperties}>
          {title}
        </span>
      </h1>
      <p
        className="mt-8 max-w-[58ch] settle text-[17px] leading-relaxed text-fg-soft"
        style={{ "--delay": "380ms" } as React.CSSProperties}
      >
        {lead}
      </p>
      {children}
    </section>
  );
}
