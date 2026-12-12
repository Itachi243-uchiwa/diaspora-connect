"use client";

import { useSyncExternalStore } from "react";

/**
 * « Cette personne est connectée », pour que l'en-tête propose « Mon espace ». Un simple indice :
 * le cookie de session est illisible par le script, et interroger l'API à chaque page publique
 * coûterait un appel à tous les visiteurs. Il n'ouvre aucun droit ; un indice périmé se corrige à
 * la première réponse 401.
 */
const KEY = "dc-signed-in";
const EVENT = "dc-signed-in-change";

export function setSignedIn(value: boolean) {
  try {
    if (value) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Stockage refusé (navigation privée stricte) : l'en-tête reste sur « Se connecter ».
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export const useSignedIn = () => useSyncExternalStore(subscribe, read, () => false);
