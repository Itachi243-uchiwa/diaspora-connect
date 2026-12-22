"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import type { Globe } from "./globe";
import { KINSHASA } from "./globe";
import { prefersCalm, useScene } from "./use-scene";

/** Charge le globe à part : ni lui ni ses points ne pèsent sur le premier affichage. */
export async function createGlobe(canvas: HTMLCanvasElement) {
  const [{ Globe }, { LAND_POINTS }] = await Promise.all([import("./globe"), import("./land-points")]);
  return new Globe(canvas, LAND_POINTS, prefersCalm());
}

/** Le globe seul, posé sur l'aplat d'une page : on peut le faire tourner. */
export function GlobeSpot({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const globe = useRef<Globe | null>(null);
  const view = (now: number) => ({
    x: 0.5,
    y: 0.5,
    r: 0.4,
    lat: KINSHASA.lat + 10,
    lon: KINSHASA.lon + Math.sin(now / 5000) * 22,
  });

  useEffect(() => {
    let gone = false;
    const canvas = ref.current;
    if (canvas)
      void createGlobe(canvas).then((created) => {
        if (gone) return created.destroy();
        globe.current = created;
        if (prefersCalm()) created.draw(1, view(0));
      });
    return () => {
      gone = true;
      globe.current?.destroy();
      globe.current = null;
    };
  }, []);

  useScene(ref, (_, now) => globe.current?.draw(now, view(now)));

  return <canvas ref={ref} aria-hidden="true" className={cn("cursor-grab touch-pan-y", className)} />;
}
