"use client";

import { useEffect, useRef } from "react";
import { prefersCalm } from "./use-scene";

/** Un chiffre qui se compte quand il arrive à l'écran. Le texte servi est déjà le bon. */
export function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    const separator = value.includes(",") ? "," : ".";
    const target = Number(value.replace(",", "."));
    if (!element || Number.isNaN(target) || prefersCalm()) return;
    const decimals = value.split(separator)[1]?.length ?? 0;
    let request = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / 1500, 1);
        element.textContent = (target * (1 - (1 - t) ** 4)).toFixed(decimals).replace(".", separator);
        if (t < 1) request = requestAnimationFrame(tick);
      };
      request = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
      element.textContent = value;
    };
  }, [value]);
  return <span ref={ref}>{value}</span>;
}
