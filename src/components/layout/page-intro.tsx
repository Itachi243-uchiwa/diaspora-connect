import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { GlobeSpot } from "@/features/voyage/globe-spot";
import { FlightPath, Wax } from "@/features/voyage/shapes";
import { cn } from "@/lib/cn";

const TONES = { sky: "flat-sky", sun: "flat-sun", flame: "flat-flame" } as const;

/**
 * Ouverture d'une page intérieure : un aplat par rubrique, un avion qui trace sa route, et un hublot
 * qui s'ouvre sur une photo, ou sur le globe.
 */
export function PageIntro({
  title,
  lead,
  note,
  tone,
  photo,
  actions,
}: {
  title: string;
  lead: ReactNode;
  /** Un fait utile sous la phrase : une date, un lieu. */
  note?: string;
  tone: keyof typeof TONES;
  photo?: { src: string; position?: string };
  actions?: ReactNode;
}) {
  return (
    <section className={cn("relative isolate bleed-top overflow-clip", TONES[tone])}>
      <Wax className="absolute top-1/2 -right-[24%] -z-10 -mt-[36vw] w-[72vw] opacity-15 max-lg:hidden" />
      <div className="container-page grid gap-x-16 lg:min-h-[min(calc(100svh-var(--header)),720px)] lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div className="relative pt-10 lg:py-20">
          <h1 className="m-0 max-w-[14ch] title-page">
            <span className="-mb-[0.14em] block overflow-clip pb-[0.18em]">
              <span className="block origin-left line-up" style={{ "--delay": "0.05s" } as CSSProperties}>
                {title}
              </span>
            </span>
          </h1>
          <p className="mt-8 mb-0 max-w-[50ch] text-lg leading-relaxed text-fg-soft lg:text-xl lg:leading-relaxed">
            {lead}
          </p>
          {note ? <p className="mt-5 mb-0 text-lg font-semibold">{note}</p> : null}
          {actions ? <div className="mt-9 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        <div className="relative max-lg:mx-auto max-lg:mt-10 max-lg:-mb-[22%] max-lg:w-[86%] max-lg:max-w-[440px]">
          <div className="relative aspect-square lg:-mr-[14%]">
            {photo ? (
              <div className="absolute inset-0 porthole">
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  preload
                  sizes="(min-width: 1024px) 45vw, 86vw"
                  className={cn("object-cover", photo.position)}
                />
              </div>
            ) : (
              <GlobeSpot className="absolute -inset-[10%] size-[120%]" />
            )}
          </div>
          <FlightPath className="pointer-events-none absolute -bottom-[4%] -left-[24%] w-[62%] max-lg:hidden" />
        </div>
      </div>
    </section>
  );
}
