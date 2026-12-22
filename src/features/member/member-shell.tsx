import type { ReactNode } from "react";
import { MemberNav } from "./member-nav";

/** Cadre de l'espace membre : la navigation de l'espace, puis l'écran. */
export function MemberShell({ children }: { children: ReactNode }) {
  return (
    <div className="container-page pt-6 pb-16 lg:pt-8 lg:pb-24">
      <MemberNav />
      <div className="mt-8 lg:mt-10">{children}</div>
    </div>
  );
}
