import Image from "next/image";
import type { CSSProperties } from "react";
import { Icon, iconFor } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

// Les onze services, trois rangs de losanges imbriqués ; les trois premiers ouvrent en tête du vote.
const ROWS = [
  ["TALENT", "BUSINESS", "INVEST", "MARKETPLACE"],
  ["HOUSING", "FINANCE", "PROJECTS"],
  ["TRAINING", "EVENTS", "NETWORK", "SUNGA"],
];
const FIRST = 3;

/** Les onze services en velours du Kasaï. Décoratif : la liste lisible est juste en dessous. */
export function ServicesWeave() {
  return (
    <div aria-hidden="true" className="relative aspect-[2/1] w-full">
      {ROWS.flatMap((codes, row) =>
        codes.map((code, index) => (
          <span
            key={code}
            className="absolute weave p-[0.5%]"
            style={
              {
                left: `${(index * 2 + (row % 2)) * 12.5}%`,
                top: `${row * 25}%`,
                width: "25%",
                height: "50%",
                "--delay": `${200 + (index * 2 + row) * 60}ms`,
              } as CSSProperties
            }
          >
            <span
              className={cn(
                "grid size-full place-items-center clip-losange",
                row === 0 && index < FIRST ? "bg-gold text-navy-950" : "bg-navy-900 text-gold-soft dark:bg-navy-800",
              )}
            >
              <Icon name={iconFor(code)} className="size-[26%]" />
            </span>
          </span>
        )),
      )}
    </div>
  );
}

/** Une photo dans le losange de la marque. */
export function LosangePhoto({ src, credit }: { src: string; credit: string }) {
  return (
    <figure className="m-0">
      <div className="relative mx-auto aspect-square w-full max-w-[440px]">
        <span aria-hidden="true" className="absolute inset-0 translate-x-[5%] bg-gold clip-losange" />
        <div className="absolute inset-0 clip-losange">
          <Image src={src} alt="" fill sizes="440px" className="object-cover" />
        </div>
      </div>
      <figcaption className="mt-3 text-right text-xs text-fg-soft">{credit}</figcaption>
    </figure>
  );
}
