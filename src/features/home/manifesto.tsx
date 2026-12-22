import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Wax } from "@/features/voyage/shapes";

/** La vision, en une phrase, contre une photo. */
export async function Manifesto({ photo = "kinshasa" }: { photo?: "kinshasa" | "youth" }) {
  const t = await getTranslations("Home.manifesto");
  const about = await getTranslations("About");
  return (
    <section aria-label={t("statement")} className="relative isolate page-grid overflow-clip flat-sun">
      <Wax className="absolute -bottom-[40%] -left-[12%] -z-10 w-[62vw] opacity-10" />
      <p className="col-[content] m-0 self-center py-14 font-display text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.08] font-normal tracking-[-0.02em] text-balance lg:col-[2/9] lg:py-28 lg:pr-16">
        {t("statement")}
      </p>
      <figure className="relative col-[full] m-0 aspect-[4/3] iris lg:col-[9/full-end] lg:aspect-auto lg:min-h-[620px]">
        <Image
          src={photo === "youth" ? "/images/projet.jpg" : "/images/kinshasa-boulevard-30-juin.jpg"}
          alt=""
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />
        {photo === "kinshasa" ? (
          <figcaption className="absolute right-0 bottom-0 bg-white px-3 py-1.5 text-xs">
            {about("photoCredit")}
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}
