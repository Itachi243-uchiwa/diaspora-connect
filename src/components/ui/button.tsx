import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type Variant = "gold" | "ghost" | "ink" | "outline";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill border border-transparent font-display font-semibold uppercase tracking-button transition duration-200 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-navy-900 hover:-translate-y-0.5 hover:bg-gold-soft",
  ghost: "border-white/35 bg-transparent text-white hover:border-gold hover:text-gold-soft",
  ink: "bg-navy-800 text-white hover:-translate-y-0.5 hover:bg-navy-700",
  outline: "border-rule bg-white text-ink hover:border-gold hover:text-navy-800",
};

const sizes: Record<Size, string> = {
  md: "px-[22px] py-[13px] text-xs",
  sm: "px-4 py-2 text-[11px]",
};

type StyleProps = { variant?: Variant; size?: Size };

export function buttonClasses({ variant = "gold", size = "md" }: StyleProps = {}, className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonClasses({ variant, size }, className)} {...props} />;
}

/** Lien interne stylé comme un bouton — conserve la langue courante. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonClasses({ variant, size }, className)} {...props} />;
}
