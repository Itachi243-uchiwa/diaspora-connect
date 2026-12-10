import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/layout/brand-mark";
import { routing } from "@/i18n/routing";
import { BRAND } from "@/lib/seo/brand-colors";

/**
 * FE-A05 — aperçu de partage sur les réseaux sociaux, une image par langue : /og/fr.png,
 * /og/en.png. Route à extension plutôt que fichier opengraph-image : elle échappe au routage
 * des langues (proxy.ts), et pageMetadata la référence explicitement — un bloc openGraph
 * déclaré par une page remplacerait sinon l'image héritée.
 */
const OG_SIZE = { width: 1200, height: 630 };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ file: `${locale}.png` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const raw = file.replace(/\.png$/, "");
  if (!file.endsWith(".png") || !hasLocale(routing.locales, raw)) notFound();
  const locale = raw;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const brand = await getTranslations({ locale, namespace: "Brand" });

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        color: "#fff",
        background: `linear-gradient(135deg, ${BRAND.navy950} 0%, ${BRAND.navy900} 55%, ${BRAND.navy700} 100%)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <BrandMark size={120} background={BRAND.navy900} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 34, letterSpacing: 12, textTransform: "uppercase" }}>{brand("name")}</span>
          <span style={{ fontSize: 18, letterSpacing: 6, color: BRAND.gold, textTransform: "uppercase" }}>
            {brand("tagline")}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 44, lineHeight: 1.3, maxWidth: 960, color: BRAND.navy200 }}>
        {t("description")}
      </div>
      <div style={{ display: "flex", width: 160, height: 6, background: BRAND.gold, borderRadius: 3 }} />
    </div>,
    OG_SIZE,
  );
}
