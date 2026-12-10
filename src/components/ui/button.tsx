import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type Variant = "gold" | "quiet" | "solid";
type Size = "md" | "sm";

// Texte en casse normale, sans espacement forcé : un bouton dit ce qu'il fait, il ne crie pas.
const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-display font-medium transition duration-300 ease-luxe disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Aplat or : l'unique appel à l'action principal d'un écran.
  gold: "bg-gold text-navy-950 hover:bg-gold-soft",
  // Contour discret, qui prend l'or au survol.
  quiet: "border border-line text-fg hover:border-gold hover:text-accent",
  // Plein, couleur du texte : action secondaire forte.
  solid: "bg-fg text-canvas hover:opacity-90",
};

const sizes: Record<Size, string> = {
  md: "h-12 px-6 text-[15px]",
  sm: "h-10 px-4 text-sm",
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
