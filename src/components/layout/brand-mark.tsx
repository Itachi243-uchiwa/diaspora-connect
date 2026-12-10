/**
 * Emblème repris de la maquette. Décoratif : le nom de marque est porté par le texte voisin.
 *
 * `gold` existe pour les images générées (aperçus de partage, icônes) : ImageResponse ne lit
 * pas les variables CSS du thème, il lui faut la valeur. Partout ailleurs, garder le défaut.
 *
 * Les deux anneaux sont de vrais arcs (72 % et 42 % du tour) et non des cercles en pointillé :
 * le moteur d'ImageResponse découpe un cercle pointillé et tourné en plusieurs tirets, et
 * l'emblème des icônes ne ressemblerait plus à celui du site.
 */
export function BrandMark({ size = 42, gold = "var(--color-gold)" }: { size?: number; gold?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g fill="none">
        <path d="M50.48 156.99 A74 74 0 1 1 163.30 140.33" stroke="#fff" strokeWidth="12" />
        <path d="M72.77 157.21 A58 58 0 0 1 99.19 48.01" stroke={gold} strokeWidth="11" />
        <path d="M34 26 H84" stroke="#fff" strokeWidth="12" />
        <path d="M52 62 C 92 34, 122 22, 152 16" stroke="#fff" strokeWidth="2.5" />
      </g>
      <g transform="translate(150 6) rotate(45) scale(1.2)" fill={gold}>
        <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
      </g>
      <g transform="translate(62 62) scale(0.76)">
        <path
          d="M16 12 L70 10 L76 16 L80 26 L96 32 L90 38 L82 46 L78 58 L70 72 L58 86 L50 92 L45 84 L40 72 L36 62 L30 56 L22 54 L12 52 L6 44 L2 34 L4 26 L10 18 Z"
          fill="#fff"
        />
        <path d="M46 56 L58 54 L64 58 L62 66 L54 68 L48 64 Z" fill={gold} />
      </g>
    </svg>
  );
}
