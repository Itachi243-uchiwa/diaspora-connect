"use client";

import { ThemeProvider as NextThemes } from "next-themes";
import type { ReactNode } from "react";

/**
 * Thèmes clair et sombre. Par défaut, celui du système ; le choix du visiteur est mémorisé
 * sur l'appareil (localStorage — pas un cookie, donc hors consentement). next-themes pose la
 * classe avant l'affichage : aucun éclair de mauvais thème au chargement.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemes>
  );
}
