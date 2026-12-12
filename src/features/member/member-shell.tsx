import type { ReactNode } from "react";
import { MemberNav } from "./member-nav";

/** Cadre de l'espace membre : la navigation de l'espace, puis l'écran. */
export function MemberShell({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="container-page py-10 lg:py-16">
      <MemberNav />
      <div className={narrow ? "mt-10 max-w-[680px]" : "mt-10"}>{children}</div>
    </div>
  );
}
