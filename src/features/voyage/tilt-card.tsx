"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { clamp, ease, mix } from "./globe";
import { useScene } from "./use-scene";

/**
 * Une carte que l'on tient : elle s'incline sous le pointeur, un reflet la traverse. Avec `back`, elle
 * arrive de dos et se retourne en entrant dans l'écran.
 */
export function TiltCard({ children, back, className }: { children: ReactNode; back?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const aim = useRef({ x: 0.5, y: 0.5 });
  const now = useRef({ x: 0.5, y: 0.5, turn: 0 });

  useScene(ref, (element) => {
    if (!card.current) return;
    const box = element.getBoundingClientRect();
    const state = now.current;
    const arrived = clamp((window.innerHeight - box.top) / (window.innerHeight * 0.5 + box.height * 0.5));
    state.x += (aim.current.x - state.x) * 0.1;
    state.y += (aim.current.y - state.y) * 0.1;
    state.turn += (arrived - state.turn) * 0.14;
    const turn = back ? ease(state.turn) : 1;
    card.current.style.transform =
      `rotateY(${mix(-190, 0, turn) + (state.x - 0.5) * 26}deg) rotateX(${mix(24, 0, turn) - (state.y - 0.5) * 20}deg) ` +
      `scale(${mix(0.7, 1, turn)})`;
    card.current.style.setProperty("--glint", `${mix(-60, 160, state.x * 0.6 + turn * 0.25)}%`);
  });

  return (
    <div
      ref={ref}
      className={cn("[perspective:1500px]", className)}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        aim.current = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
      }}
      onPointerLeave={() => {
        aim.current = { x: 0.5, y: 0.5 };
      }}
    >
      <div ref={card} className="relative [transform-style:preserve-3d]">
        <div className="relative overflow-clip rounded-[4.2%/6.4%] [backface-visibility:hidden]">
          {children}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[var(--glint,-60%)] w-[18%] -skew-x-20 bg-white/12"
          />
        </div>
        {back ? (
          <div aria-hidden="true" className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
            {back}
          </div>
        ) : null}
      </div>
    </div>
  );
}
