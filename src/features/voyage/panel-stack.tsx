"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { clamp } from "./globe";
import { Wax } from "./shapes";
import { useScene } from "./use-scene";

export type Panel = { key: string; flat: string; icon: ReactNode; title: string; body: string; action?: ReactNode };

/** Grands panneaux de couleur qui s'empilent au défilement ; celui du dessous recule et penche. */
export function PanelStack({ panels, titleAs: Title = "h3" }: { panels: Panel[]; titleAs?: "h3" | "h4" }) {
  const ref = useRef<HTMLUListElement>(null);

  useScene(ref, (list) => {
    const items = [...list.children] as HTMLElement[];
    items.forEach((item, index) => {
      const next = items[index + 1];
      const panel = item.firstElementChild as HTMLElement | null;
      if (!next || !panel) return;
      const box = item.getBoundingClientRect();
      const covered = clamp((box.bottom - next.getBoundingClientRect().top) / box.height);
      panel.style.transform = `scale(${1 - covered * 0.06}) rotate(${(index % 2 ? 1 : -1) * covered * 2}deg)`;
    });
  });

  return (
    <ul ref={ref} className="m-0 grid list-none gap-6 p-0 lg:gap-10">
      {panels.map(({ key, flat, icon, title, body, action }, index) => (
        <li key={key} className="sticky" style={{ top: `calc(var(--header) + ${index * 14}px)` }}>
          <div
            className={cn(
              "relative isolate grid min-h-[300px] origin-top gap-8 overflow-clip rounded-[32px] p-7 sm:min-h-[440px] sm:p-10 lg:min-h-[min(66svh,560px)] lg:grid-cols-[1.25fr_1fr] lg:rounded-[44px] lg:p-14",
              flat,
            )}
          >
            <Wax className="absolute -right-[18%] -bottom-[55%] -z-10 w-[92%] opacity-20 lg:-right-[8%] lg:-bottom-[45%] lg:w-[62%]" />
            <div className="flex flex-col items-start justify-between gap-8">
              <Title className="m-0 text-[clamp(2.4rem,5.6vw,5.2rem)] leading-[0.98]">{title}</Title>
              <div>
                <p className="m-0 max-w-[38ch] text-lg leading-relaxed text-fg-soft lg:text-xl lg:leading-relaxed">
                  {body}
                </p>
                {action ? <div className="mt-6">{action}</div> : null}
              </div>
            </div>
            <div className="grid size-24 place-items-center self-end justify-self-end rounded-full bg-raised text-navy-900 max-lg:absolute max-lg:right-7 max-lg:bottom-7 max-sm:hidden lg:size-[min(24vw,340px)] lg:self-center lg:[&_svg]:size-[46%]">
              {icon}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
