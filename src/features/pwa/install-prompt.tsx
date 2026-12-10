"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED_KEY = "dc-install-dismissed-at";
const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;

function recentlyDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISSED_KEY));
    return Number.isFinite(at) && Date.now() - at < SNOOZE_MS;
  } catch {
    return false;
  }
}

/**
 * FE-A07 — invitation à l'installation, « non intrusive » :
 *   - n'apparaît que si le navigateur la propose (beforeinstallprompt — Chrome, Edge,
 *     Android ; Safari installe par son propre menu et ne voit rien) ;
 *   - discrète, en bas d'écran, sans bloquer la page ni voler le focus ;
 *   - « Plus tard » la fait taire trente jours, mémorisé sur l'appareil.
 */
export function InstallPrompt() {
  const t = useTranslations("Install");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  // N'apparaît qu'après un premier défilement : jamais par-dessus le message d'accueil.
  const [engaged, setEngaged] = useState(false);

  // Proposée à partir de la deuxième page vue dans la session : un visiteur qui revient, pas
  // quelqu'un qui découvre le site.
  const pathname = usePathname();
  const [pages, setPages] = useState(0);
  useEffect(() => {
    // Des chemins distincts, et non des passages : un effet rejoué (mode strict, retour sur la
    // même page) ne doit pas compter pour une deuxième page.
    let paths: string[] = [];
    try {
      paths = JSON.parse(sessionStorage.getItem("dc-paths") ?? "[]") as string[];
    } catch {}
    if (!paths.includes(pathname)) paths.push(pathname);
    sessionStorage.setItem("dc-paths", JSON.stringify(paths));
    setPages(paths.length); // eslint-disable-line react-hooks/set-state-in-effect -- lecture de sessionStorage, côté client seulement
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      if (pages >= 2 && window.scrollY > window.innerHeight * 0.5) setEngaged(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pages]);

  useEffect(() => {
    function onBeforeInstall(event: Event) {
      event.preventDefault();
      if (!recentlyDismissed()) setDeferred(event as BeforeInstallPromptEvent);
    }
    function onInstalled() {
      setDeferred(null);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!deferred || !engaged) return null;

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  }

  function later() {
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {
      // Stockage indisponible (navigation privée) : l'invitation reviendra, sans plus.
    }
    setDeferred(null);
  }

  return (
    <aside
      aria-labelledby="install-title"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-xl flex-col gap-3 rounded-card bg-raised p-4 text-fg-soft shadow-lg sm:flex-row sm:items-center"
    >
      <div className="flex-1">
        <p id="install-title" className="m-0 font-display text-sm font-semibold text-white">
          {t("title")}
        </p>
        <p className="m-0 mt-1 text-xs leading-relaxed">{t("body")}</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="quiet" onClick={later}>
          {t("later")}
        </Button>
        <Button size="sm" onClick={install}>
          {t("install")}
        </Button>
      </div>
    </aside>
  );
}
