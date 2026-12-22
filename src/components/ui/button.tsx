import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type Variant = "primary" | "quiet";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill border-2 font-sans font-semibold no-underline transition duration-300 ease-luxe hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Plein : l'unique appel à l'action principal d'un écran. Sa couleur suit l'aplat qui le porte.
  primary: "border-action bg-action text-on-action hover:border-fg hover:bg-fg hover:text-canvas",
  quiet: "border-line text-fg hover:border-fg",
};

const sizes: Record<Size, string> = {
  md: "h-13 px-6 text-base",
  sm: "h-10 px-4 text-sm",
};

type StyleProps = { variant?: Variant; size?: Size };

export function buttonClasses({ variant = "primary", size = "md" }: StyleProps = {}, className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonClasses({ variant, size }, className)} {...props} />;
}

/** Lien interne stylé comme un bouton — conserve la langue courante. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonClasses({ variant, size }, className)} {...props} />;
}
