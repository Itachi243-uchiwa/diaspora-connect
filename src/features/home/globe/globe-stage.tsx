"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { GlobePalette } from "./globe-scene";

const GlobeScene = dynamic(() => import("./globe-scene"), { ssr: false });

const PALETTES: Record<"light" | "dark", GlobePalette> = {
  light: { land: "#7d8bad", africa: "#081d48", gold: "#c4822b", sphere: "#ffffff", rim: "#9aa9c9" },
  dark: { land: "#8495bb", africa: "#f2f4f8", gold: "#d69339", sphere: "#061639", rim: "#5d76b3" },
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const prefersReducedMotion = () => window.matchMedia(REDUCED).matches;
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Place du globe dans le hero. La scène 3D n'est montée qu'une fois la page au repos
 * (requestIdleCallback) : le message principal et l'appel à l'action s'affichent d'abord,
 * même en 3G (FE-B01). Sans WebGL, rien ne s'affiche ici — le hero reste complet sans lui.
 *
 * Mouvement réduit : globe immobile, fils déjà tendus. Hors écran : animation suspendue.
 */
export function GlobeStage() {
  const { resolvedTheme } = useTheme();
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);

  useEffect(() => {
    if (!supportsWebGL()) return;
    const start = () => setReady(true);
    const idle = window.requestIdleCallback?.(start, { timeout: 1200 }) ?? window.setTimeout(start, 400);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const palette = PALETTES[resolvedTheme === "light" ? "light" : "dark"];

  return (
    <div ref={host} className="absolute inset-0">
      {ready ? <GlobeScene palette={palette} animate={!reducedMotion && visible} /> : null}
    </div>
  );
}
