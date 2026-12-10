import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { BrandMark } from "@/components/layout/brand-mark";
import { BRAND } from "@/lib/seo/brand-colors";

/**
 * Icônes de l'application (FE-A05 pour le logo des données structurées, FE-A07 pour le
 * manifeste). Générées depuis l'emblème plutôt que livrées en fichiers : une seule source,
 * qui ne diverge pas de la marque.
 *
 * Les noms portent une extension pour ne pas passer par le routage des langues (proxy.ts).
 * « maskable » garde une marge de 20 % : Android découpe l'icône en cercle ou en goutte.
 */
const ICONS = {
  "icon-192.png": { size: 192, maskable: false },
  "icon-512.png": { size: 512, maskable: false },
  "icon-maskable-512.png": { size: 512, maskable: true },
  "apple-touch-icon.png": { size: 180, maskable: true },
} as const;

type IconFile = keyof typeof ICONS;

export function generateStaticParams() {
  return Object.keys(ICONS).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!Object.hasOwn(ICONS, file)) notFound();
  const { size, maskable } = ICONS[file as IconFile];
  const mark = Math.round(size * (maskable ? 0.6 : 0.82));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: BRAND.navy900,
        borderRadius: maskable ? 0 : size * 0.18,
      }}
    >
      <BrandMark size={mark} background={BRAND.navy900} />
    </div>,
    { width: size, height: size },
  );
}
