"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useTheme } from "next-themes";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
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

/** Une 3D qui ne se charge pas (réseau, mémoire) ne doit jamais emporter la page : l'image reste. */
class Fallback extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Place du globe dans le hero. La scène 3D n'est montée qu'une fois la page au repos
 * (requestIdleCallback) : le message principal et l'appel à l'action s'affichent d'abord,
 * même en 3G (FE-B01). Sans WebGL, rien ne s'affiche ici — le hero reste complet sans lui.
 *
 * Mouvement réduit : globe immobile, fils déjà tendus. Hors écran : animation suspendue.
 */
export function GlobeStage({ focus = null }: { focus?: number | null }) {
  const { resolvedTheme } = useTheme();
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [drawn, setDrawn] = useState(false);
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

  const onDrawn = useCallback(() => setDrawn(true), []);
  // Contexte graphique perdu (mémoire d'un téléphone) : retour à l'image fixe.
  const onLost = useCallback(() => {
    setDrawn(false);
    setReady(false);
  }, []);

  const theme = resolvedTheme === "light" ? "light" : "dark";
  const palette = PALETTES[theme];

  // Image fixe du globe : affichée avant le chargement de la 3D, et à demeure si WebGL manque
  // (vieux Android, économie d'énergie). La moitié du hero n'est jamais vide.
  return (
    <div ref={host} className="absolute inset-0">
      {/* Le thème est choisi par CSS, sans attendre JavaScript : pas d'éclair de mauvais thème. */}
      {(["light", "dark"] as const).map((variant) => (
        <Image
          key={variant}
          src={`/images/globe-full-${variant}.webp`}
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 1024px) 53vw, 100vw"
          className={`object-contain transition-opacity duration-1000 ${variant === "light" ? "dark:hidden" : "hidden dark:block"} ${drawn ? "opacity-0" : "opacity-100"}`}
        />
      ))}
      {ready ? (
        <Fallback onError={onLost}>
          <div className={`absolute inset-0 transition-opacity duration-1000 ${drawn ? "opacity-100" : "opacity-0"}`}>
            <GlobeScene
              palette={palette}
              animate={!reducedMotion && visible}
              focus={focus}
              onDrawn={onDrawn}
              onLost={onLost}
            />
          </div>
        </Fallback>
      ) : null}
    </div>
  );
}
