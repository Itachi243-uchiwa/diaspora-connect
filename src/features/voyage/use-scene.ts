"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";
import { clamp } from "./globe";

export const prefersCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Une scène liée au défilement : `frame` est appelée à chaque image, seulement tant que l'élément est
 * à l'écran. Rien ne tourne si la personne a demandé moins de mouvement.
 */
export function useScene<T extends HTMLElement>(ref: RefObject<T | null>, frame: (element: T, now: number) => void) {
  const onFrame = useEffectEvent(frame);
  useEffect(() => {
    const element = ref.current;
    if (!element || prefersCalm()) return;
    let request = 0;
    const loop = (now: number) => {
      onFrame(element, now);
      request = requestAnimationFrame(loop);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (entry.isIntersecting) request = requestAnimationFrame(loop);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
    };
  }, [ref]);
}

/** Avancement, de 0 à 1, d'une section plus haute que l'écran dont le contenu est épinglé. */
export function pinned(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  const travel = box.height - window.innerHeight;
  return travel < 20 ? 0 : clamp(-box.top / travel);
}
