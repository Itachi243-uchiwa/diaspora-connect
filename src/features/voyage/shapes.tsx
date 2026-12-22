import { cn } from "@/lib/cn";

/** Nuage en aplat : trois ronds et une base. */
export function Cloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 160" aria-hidden="true" className={cn("fill-white", className)}>
      <circle cx="120" cy="92" r="62" />
      <circle cx="210" cy="72" r="72" />
      <circle cx="300" cy="100" r="54" />
      <rect x="20" y="96" width="370" height="64" rx="32" />
    </svg>
  );
}

const RINGS = [
  { r: 470, width: 10 },
  { r: 405, width: 28, dash: true },
  { r: 330, width: 10 },
  { r: 268, width: 28, dash: true },
  { r: 200, width: 10 },
  { r: 140, width: 28, dash: true },
];

/** Médaillon inspiré du wax : cercles pleins, cercles rompus, graines. Il prend la couleur du texte. */
export function Wax({ className }: { className?: string }) {
  return (
    <svg viewBox="-500 -500 1000 1000" aria-hidden="true" fill="none" className={cn("wax", className)}>
      {RINGS.map(({ r, width, dash }) => (
        <circle
          key={r}
          r={r}
          stroke="currentColor"
          strokeWidth={width}
          strokeDasharray={dash ? `${(r * Math.PI) / 24} ${(r * Math.PI) / 36}` : undefined}
        />
      ))}
      {[437, 299, 170].flatMap((r) => {
        const seeds = Math.round(r / 11);
        return Array.from({ length: seeds }, (_, i) => (
          <ellipse
            key={`${r}-${i}`}
            cx={r}
            rx="6"
            ry="13"
            fill="currentColor"
            transform={`rotate(${(i * 360) / seeds})`}
          />
        ));
      })}
    </svg>
  );
}

const ARC = "M10 150 Q 250 -70 590 60";

/** La traînée de l'avion du logo : elle se trace, l'avion la suit une fois et se pose. */
export function FlightPath({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 170" aria-hidden="true" fill="none" className={cn("overflow-visible", className)}>
      <path d={ARC} pathLength={1} className="draw-line" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="10" cy="150" r="7" fill="currentColor" />
      <g className="fly" style={{ offsetPath: `path("${ARC}")` }}>
        <path
          transform="scale(2.1)"
          fill="currentColor"
          d="M13 0 6-2.4.5-11h-3l2.4 8h-5.4l-2.4-3.2h-2L-8.7 0l-1.200 6.200h2l2.400-3.200h5.400l-2.400 8h3L6 2.400z"
        />
      </g>
    </svg>
  );
}

/** Deux bandeaux de mots qui se croisent. Décoratifs : chaque mot est déjà le titre d'un parcours. */
export function WordBands({ words }: { words: string[] }) {
  const line = [...words, ...words].map((word, index) => (
    <span key={index} className="flex items-center">
      {word}
      <span className="mx-7 size-4 rounded-full bg-sun lg:mx-10 lg:size-5" />
    </span>
  ));
  return (
    <div aria-hidden="true" className="group relative overflow-x-clip py-14 lg:py-20">
      {["flat-flame rotate-[1.6deg]", "relative -mt-5 -rotate-[2deg] bg-navy-900 text-white lg:-mt-8"].map(
        (look, index) => (
          <div key={look} className={cn("-mx-6 overflow-x-clip py-3.5 lg:py-5", look)}>
            <div
              className={cn(
                "flex w-max marquee font-display text-[clamp(1.5rem,3vw,2.7rem)] leading-tight whitespace-nowrap group-hover:[animation-play-state:paused]",
                index === 0 && "[animation-direction:reverse]",
              )}
            >
              {line}
            </div>
          </div>
        ),
      )}
    </div>
  );
}
