import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "light" | "dark";

const tones: Record<Tone, string> = {
  light: "border-rule bg-white text-ink",
  dark: "border-white/12 bg-navy-800 text-white",
};

export function Card({ tone = "light", className, ...props }: ComponentProps<"div"> & { tone?: Tone }) {
  return <div className={cn("rounded-card border p-6 shadow-sm", tones[tone], className)} {...props} />;
}

/** Sur-titre en capitales espacées, en or — motif récurrent de la charte. */
export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("font-display text-[11px] font-semibold tracking-eyebrow text-gold uppercase", className)}
      {...props}
    />
  );
}
