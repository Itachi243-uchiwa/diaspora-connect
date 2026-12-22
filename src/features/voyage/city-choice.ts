"use client";

import { useSyncExternalStore } from "react";
import type { CityId } from "@/features/home/diaspora-cities";

export type City = CityId | "elsewhere";

// La ville choisie dans la phrase : le globe éclaire sa route, les billets en partent.
let chosen: City | null = null;
const listeners = new Set<() => void>();

export function chooseCity(city: City) {
  chosen = city;
  listeners.forEach((notify) => notify());
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

/** `null` tant que la personne n'a rien choisi. */
export const useCityChoice = () =>
  useSyncExternalStore(
    subscribe,
    () => chosen,
    () => null,
  );
