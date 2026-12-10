"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";

/**
 * Marque « vu » chaque élément [data-reveal] à son entrée dans l'écran ; le CSS fait le reste.
 * La classe js-reveal n'est posée qu'ici : sans JavaScript, rien n'est masqué.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-shown", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    document.querySelectorAll("[data-reveal]:not([data-shown])").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
