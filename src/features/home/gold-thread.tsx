"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Le fil d'or : la traînée de l'avion du logo, tirée le long de la page au rythme du défilement,
 * du hero jusqu'à Kinshasa (la clôture). Dans la marge droite, sur grand écran seulement ;
 * immobile et entier sous « mouvement réduit ».
 */
export function GoldThread() {
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const line = path.current;
    if (!line) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const length = line.getTotalLength();
      gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
      gsap.set(dot.current, { opacity: 0, scale: 0, transformOrigin: "center" });
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      timeline
        .to(line, { strokeDashoffset: 0, ease: "none" })
        .to(dot.current, { opacity: 1, scale: 1, duration: 0.04 }, ">-0.04");
      return () => timeline.kill();
    });
    return () => media.revert();
  }, []);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 1000"
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-[100svh] right-[max(1rem,calc((100vw-1240px)/2-3rem))] bottom-24 hidden w-10 lg:block"
      fill="none"
    >
      <path
        ref={path}
        d="M20 0 C 36 120, 4 240, 20 360 S 36 600, 20 720 S 6 900, 20 990"
        stroke="#c4822b"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
      <circle ref={dot} cx="20" cy="990" r="5" fill="#c4822b" />
    </svg>
  );
}
