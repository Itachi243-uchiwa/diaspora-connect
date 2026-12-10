"use client";

import { useEffect } from "react";

/**
 * FE-A07 — enregistre le service worker, en production seulement : en développement il
 * servirait des pages périmées et masquerait les changements.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Sans service worker, le site fonctionne normalement : seul le hors-ligne manque.
    });
  }, []);
  return null;
}
