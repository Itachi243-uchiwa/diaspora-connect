// Drapeau de la République démocratique du Congo (2006) : champ bleu ciel, écharpe rouge
// bordée de jaune du coin inférieur gauche au coin supérieur droit, étoile jaune en haut à gauche.
export const DRC = { blue: "#007fff", yellow: "#f7d618", red: "#ce1021" } as const;

const STAR =
  "M0,-1 L0.2245,-0.309 L0.9511,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.9511,-0.309 L-0.2245,-0.309 Z";

/** Le drapeau, aux proportions officielles 3:4. Décoratif par défaut ; donner un label sinon. */
export function DrcFlag({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 800 600"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect width="800" height="600" fill={DRC.blue} />
      <path d="M0 600 L0 450 L600 0 L800 0 L800 150 L200 600 Z" fill={DRC.yellow} />
      <path d="M0 600 L0 525 L700 0 L800 0 L800 75 L100 600 Z" fill={DRC.red} />
      <path d={STAR} fill={DRC.yellow} transform="translate(136 136) scale(102)" />
    </svg>
  );
}

/** L'écharpe et l'étoile seules, en grand, sur l'aplat bleu de la clôture. */
export function DrcSash({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" fill="none">
      <path d="M-40 440 L440 -40" stroke={DRC.yellow} strokeWidth="64" />
      <path d="M-40 440 L440 -40" stroke={DRC.red} strokeWidth="40" />
      <path d={STAR} fill={DRC.yellow} transform="translate(80 80) scale(44)" />
    </svg>
  );
}

/** Fine bande nationale : la diagonale du drapeau ramenée à une ligne, en tête de chaque page. */
export function DrcBand() {
  return (
    <div aria-hidden="true" className="flex h-1 w-full">
      <span className="flex-[7]" style={{ background: DRC.blue }} />
      <span className="flex-[0.6]" style={{ background: DRC.yellow }} />
      <span className="flex-[1.6]" style={{ background: DRC.red }} />
      <span className="flex-[0.6]" style={{ background: DRC.yellow }} />
      <span className="flex-[3]" style={{ background: DRC.blue }} />
    </div>
  );
}
