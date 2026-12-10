import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** Emblème repris de la maquette. Décoratif : le nom de marque est porté par le texte voisin. */
export function BrandMark({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g fill="none">
        <circle
          cx="100"
          cy="102"
          r="74"
          stroke="#fff"
          strokeWidth="12"
          pathLength="100"
          strokeDasharray="72 28"
          transform="rotate(132 100 102)"
        />
        <circle
          cx="100"
          cy="106"
          r="58"
          stroke="var(--color-gold)"
          strokeWidth="11"
          pathLength="100"
          strokeDasharray="42 58"
          transform="rotate(118 100 106)"
        />
        <path d="M34 26 H84" stroke="#fff" strokeWidth="12" />
        <path d="M52 62 C 92 34, 122 22, 152 16" stroke="#fff" strokeWidth="2.5" />
      </g>
      <g transform="translate(150 6) rotate(45) scale(1.2)" fill="var(--color-gold)">
        <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
      </g>
      <g transform="translate(62 62) scale(0.76)">
        <path
          d="M16 12 L70 10 L76 16 L80 26 L96 32 L90 38 L82 46 L78 58 L70 72 L58 86 L50 92 L45 84 L40 72 L36 62 L30 56 L22 54 L12 52 L6 44 L2 34 L4 26 L10 18 Z"
          fill="#fff"
        />
        <path d="M46 56 L58 54 L64 58 L62 66 L54 68 L48 64 Z" fill="var(--color-gold)" />
      </g>
    </svg>
  );
}

export async function Brand() {
  const t = await getTranslations("Brand");
  return (
    <Link href="/" aria-label={t("homeLink")} className="flex items-center gap-3 text-white no-underline">
      <BrandMark />
      <span className="font-display text-[13px] leading-none font-light tracking-wordmark uppercase">
        {t("name")}
        <small className="mt-[7px] block text-[0.46em] tracking-[0.3em] text-gold">{t("tagline")}</small>
      </span>
    </Link>
  );
}
