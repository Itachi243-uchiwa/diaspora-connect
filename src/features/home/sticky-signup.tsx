"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { signupStartAttributes } from "@/features/analytics/track";
import { useSignedIn } from "@/features/member/session-hint";
import { cn } from "@/lib/cn";

/**
 * Mobile seulement : une fois le hero dépassé, l'inscription reste à portée de pouce. Elle se
 * retire au-dessus du pied de page, où la clôture porte déjà le même bouton.
 */
export function StickySignup() {
  const t = useTranslations("Home.hero");
  const signedIn = useSignedIn();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const footer = document.querySelector("footer");
      const nearEnd = footer ? footer.getBoundingClientRect().top < window.innerHeight * 1.2 : false;
      setShown(window.scrollY > window.innerHeight * 0.9 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Déjà membre : le bouton « Mon espace » de l'en-tête suffit.
  if (signedIn) return null;
  return (
    <div
      aria-hidden={!shown}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/90 p-3 backdrop-blur-xl transition-transform duration-500 ease-luxe lg:hidden",
        shown ? "translate-y-0" : "pointer-events-none translate-y-full",
      )}
    >
      <ButtonLink
        href="/inscription"
        className="w-full"
        tabIndex={shown ? undefined : -1}
        {...signupStartAttributes("sticky")}
      >
        {t("primary")}
      </ButtonLink>
    </div>
  );
}
