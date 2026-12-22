import type { ReactNode } from "react";
import { PageIntro } from "./page-intro";

/** Gabarit commun des pages 404 et 500 : message clair, sans détail technique, et le globe pour repartir. */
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
  return <PageIntro tone="sun" title={title} lead={body} note={code} actions={actions} />;
}
