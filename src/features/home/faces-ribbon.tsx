import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { FINALISTS, PITCH_PATH, WINNER } from "@/features/events/pitch";

const RINGS = ["border-sun", "border-sky", "border-flame"];

/** La lauréate et les finalistes de Pitch ton projet : de vraies personnes, nommées, côte à côte. */
export async function FacesRibbon() {
  const t = await getTranslations("Home.faces");
  return (
    <section aria-labelledby="visages-titre" className="container-page py-16 lg:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="visages-titre" className="m-0 max-w-[18ch] title-section">
          {t("title")}
        </h2>
        <Link href={PITCH_PATH} className="py-1.5 font-semibold text-accent">
          {t("cta")}
        </Link>
      </div>
      <ul className="m-0 mt-8 list-none max-lg:swipe max-lg:py-0 lg:mt-14 lg:grid lg:grid-cols-6 lg:gap-6 lg:p-0">
        {[WINNER, ...FINALISTS].map((finalist, index) => (
          <li key={finalist.file} className="max-lg:w-[40vw] max-lg:max-w-[200px]">
            <figure className="group m-0 flex h-full flex-col items-center text-center">
              <div
                className={cn(
                  "relative aspect-square w-full overflow-clip rounded-full border-8 transition-transform duration-500 ease-luxe group-hover:-translate-y-3",
                  RINGS[index % 3],
                )}
              >
                <Image
                  src={`/images/pitch/${finalist.file}-portrait.jpg`}
                  alt=""
                  fill
                  sizes="220px"
                  className="rounded-full object-cover object-top"
                />
              </div>
              <figcaption className={cn("mt-4 px-3 py-3", finalist.file === WINNER.file && "rounded-card flat-sun")}>
                <span className="block text-lg leading-tight font-bold">{finalist.name}</span>
                <span className="mt-2 block text-sm leading-snug text-fg-soft">
                  {t(finalist.file === WINNER.file ? "winner" : "finalist")}, {finalist.province}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
