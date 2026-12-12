"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api/client";
import { setSignedIn } from "./session-hint";

/** Sans session : vers la connexion, en revenant ici ensuite. */
export function goToLogin() {
  setSignedIn(false);
  const here = window.location.pathname;
  window.location.replace(`${here.startsWith("/en") ? "/en" : ""}/connexion?suivant=${encodeURIComponent(here)}`);
}

/** Charge une ressource du membre connecté. `path` et `locale` sont fixes pour la vie de l'écran. */
export function useMemberData<T>(path: string, locale?: string) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void apiGet<T>(path, locale).then((result) => {
      if (!active) return;
      if (result.ok) {
        setSignedIn(true);
        setData(result.data);
      } else if (result.error.status === 401) goToLogin();
      else setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [path, locale]);

  return { data, setData, failed };
}
