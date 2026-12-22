import { getTranslations } from "next-intl/server";
import { WordBands } from "@/features/voyage/shapes";
import { INTENTS } from "./diaspora-cities";
import { TicketRail } from "./ticket-rail";

/** Les six parcours, en billets : chacun part de la ville choisie et mène à l'inscription. */
export async function Journeys() {
  const t = await getTranslations("Home.journeys");
  return (
    <>
      <TicketRail title={t("title")} lead={t("lead")} />
      <WordBands words={INTENTS.map((intent) => t(`items.${intent}.name`))} />
    </>
  );
}
