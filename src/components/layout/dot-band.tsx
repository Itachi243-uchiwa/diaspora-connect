/**
 * Bande de points : la signature du site (globe, chiffres) reprise au pied de page. Les points
 * s'éclaircissent vers le bas, comme une ville vue de nuit.
 *
 * Aléa déterministe (hachage de l'indice) : Cache Components interdit Math.random en plein
 * rendu, et la bande doit être identique d'une page à l'autre.
 */
const COLS = 96;
const ROWS = 9;
const GAP = 10;

function noise(index: number): number {
  const x = Math.sin(index * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function DotBand() {
  const dots: { cx: number; cy: number; opacity: number; gold: boolean }[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const n = noise(row * COLS + col);
      // Densité croissante vers le bas, plus forte au centre.
      const centre = 1 - Math.abs(col - COLS / 2) / (COLS / 2);
      const chance = (row / (ROWS - 1)) * 0.75 + centre * 0.2;
      if (n > chance) continue;
      dots.push({ cx: col * GAP + GAP / 2, cy: row * GAP + GAP / 2, opacity: 0.25 + n * 0.75, gold: n < 0.12 });
    }
  }
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${COLS * GAP} ${ROWS * GAP}`}
      preserveAspectRatio="xMidYMax slice"
      className="block h-24 w-full"
    >
      {dots.map((dot) => (
        <circle
          key={`${dot.cx}-${dot.cy}`}
          cx={dot.cx}
          cy={dot.cy}
          r={1.9}
          className={dot.gold ? "fill-gold" : "fill-fg-soft"}
          opacity={dot.gold ? Math.min(1, dot.opacity + 0.2) : dot.opacity * 0.45}
        />
      ))}
    </svg>
  );
}
