import { BRAND_GOLD, BRAND_GOLD_PATH, BRAND_INK_PATH, BRAND_NAVY, BRAND_VIEWBOX } from "@/components/layout/brand-mark";
import { qrPath } from "./qr";
import { photoUrl, type Card } from "./types";

/**
 * Le dessin de la carte (FE-F04). Un seul tracé, sur canvas : l'aperçu à l'écran, le PNG et le PDF
 * sont la même image, ils ne peuvent pas diverger. Couleurs littérales : la carte garde la charte,
 * quel que soit le thème.
 */
export const CARD_WIDTH = 1586;
export const CARD_HEIGHT = 1000;
const MARGIN = 90;
const GOLD_SOFT = "#e2b877";
const MUTED = "#b9c6e2";

export type CardLabels = { idLabel: string; country: string; since: string };

const family = (variable: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || fallback;

async function loadImage(src: string): Promise<HTMLImageElement | null> {
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

/** Réduit le corps jusqu'à ce que le texte tienne : un nom long ne déborde pas sur le bord. */
function fitText(
  context: CanvasRenderingContext2D,
  text: string,
  font: (size: number) => string,
  size: number,
  width: number,
) {
  let current = size;
  context.font = font(current);
  while (current > 30 && context.measureText(text).width > width) {
    current -= 2;
    context.font = font(current);
  }
}

/** @param rounded coins transparents (écran, PNG) ou pleins (PDF, qui ne connaît pas la transparence du JPEG) */
export async function drawCard(canvas: HTMLCanvasElement, card: Card, labels: CardLabels, rounded = true) {
  const brand = family("--font-montserrat", "sans-serif");
  const display = family("--font-fraunces", "serif");
  const sans = family("--font-jakarta", "sans-serif");
  const [photo] = await Promise.all([
    card.photoRevision ? loadImage(photoUrl("large", card.photoRevision)) : null,
    // Sans cela, le premier dessin se ferait avec la police de repli. `allSettled` : la liste contient
    // aussi les polices de repli de next/font, qui pointent vers Arial ; là où Arial n'est pas
    // installée, leur chargement échoue, ce qui ne doit pas empêcher de dessiner la carte.
    Promise.allSettled(
      [`300 80px ${brand}`, `400 72px ${display}`, `500 34px ${sans}`].map((font) => document.fonts.load(font)),
    ),
  ]);

  // Dessin hors écran, posé d'un coup : deux appels simultanés ne se mélangent pas.
  const sheet = document.createElement("canvas");
  sheet.width = CARD_WIDTH;
  sheet.height = CARD_HEIGHT;
  const context = sheet.getContext("2d");
  if (!context) return;

  if (rounded) {
    context.beginPath();
    context.roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 64);
    context.clip();
  }
  const night = context.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  night.addColorStop(0, BRAND_NAVY);
  night.addColorStop(1, "#040c22");
  context.fillStyle = night;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Bande aux couleurs de la RDC, comme en tête du site.
  const band = ["#007fff", "#f7d618", "#ce1021"];
  band.forEach((color, index) => {
    context.fillStyle = color;
    context.fillRect((CARD_WIDTH / 3) * index, CARD_HEIGHT - 12, CARD_WIDTH / 3 + 1, 12);
  });

  const scale = 120 / BRAND_VIEWBOX.height;
  context.save();
  context.translate(MARGIN, 76);
  context.scale(scale, scale);
  context.translate(-BRAND_VIEWBOX.x, -BRAND_VIEWBOX.y);
  context.fillStyle = "#fff";
  context.fill(new Path2D(BRAND_INK_PATH), "evenodd");
  context.fillStyle = BRAND_GOLD;
  context.fill(new Path2D(BRAND_GOLD_PATH), "evenodd");
  context.restore();

  context.textBaseline = "alphabetic";
  context.fillStyle = "#fff";
  context.font = `400 36px ${brand}`;
  context.letterSpacing = "12px";
  context.fillText("DIASPORA ID", MARGIN + 140, 150);
  context.letterSpacing = "0px";

  const photoTop = 270;
  const photoSide = 290;
  context.save();
  context.beginPath();
  context.roundRect(MARGIN, photoTop, photoSide, photoSide, 36);
  context.clip();
  if (photo) context.drawImage(photo, MARGIN, photoTop, photoSide, photoSide);
  else {
    context.fillStyle = "#16336c";
    context.fillRect(MARGIN, photoTop, photoSide, photoSide);
    context.fillStyle = GOLD_SOFT;
    context.font = `400 120px ${display}`;
    context.textAlign = "center";
    context.fillText(
      `${[...card.firstName][0] ?? ""}${[...card.lastName][0] ?? ""}`.toUpperCase(),
      MARGIN + photoSide / 2,
      photoTop + photoSide / 2 + 42,
    );
    context.textAlign = "left";
  }
  context.restore();

  const textLeft = MARGIN + photoSide + 56;
  const textWidth = CARD_WIDTH - MARGIN - textLeft;
  context.fillStyle = "#fff";
  fitText(context, `${card.firstName} ${card.lastName}`, (size) => `400 ${size}px ${display}`, 78, textWidth);
  context.fillText(`${card.firstName} ${card.lastName}`, textLeft, 372);
  context.fillStyle = MUTED;
  fitText(context, labels.country, (size) => `500 ${size}px ${sans}`, 38, textWidth);
  context.fillText(labels.country, textLeft, 450);
  context.font = `500 32px ${sans}`;
  context.fillText(labels.since, textLeft, 508);

  context.fillStyle = GOLD_SOFT;
  context.font = `500 30px ${sans}`;
  context.fillText(labels.idLabel, MARGIN, 752);
  context.fillStyle = "#fff";
  context.font = `300 100px ${brand}`;
  context.letterSpacing = "14px";
  context.fillText(card.dcjId, MARGIN - 4, 864);
  context.letterSpacing = "0px";

  const qr = qrPath(card.qrUrl);
  const qrSide = 350;
  const qrLeft = CARD_WIDTH - MARGIN - qrSide;
  const qrTop = CARD_HEIGHT - 70 - qrSide;
  context.fillStyle = "#fff";
  context.beginPath();
  context.roundRect(qrLeft, qrTop, qrSide, qrSide, 24);
  context.fill();
  context.save();
  context.translate(qrLeft, qrTop);
  context.scale(qrSide / qr.size, qrSide / qr.size);
  context.fillStyle = "#000";
  context.fill(new Path2D(qr.path));
  context.restore();

  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  canvas.getContext("2d")?.drawImage(sheet, 0, 0);
}

export async function cardPng(card: Card, labels: CardLabels): Promise<Blob> {
  const canvas = document.createElement("canvas");
  await drawCard(canvas, card, labels);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG"))), "image/png"),
  );
}

/**
 * PDF d'une page au format carte bancaire (85,6 × 54 mm), écrit à la main : une image JPEG posée
 * sur une page ne justifie pas une bibliothèque de plusieurs centaines de kilo-octets.
 */
export async function cardPdf(card: Card, labels: CardLabels): Promise<Blob> {
  const canvas = document.createElement("canvas");
  await drawCard(canvas, card, labels, false);
  const jpeg = Uint8Array.from(atob(canvas.toDataURL("image/jpeg", 0.95).split(",")[1]), (c) => c.charCodeAt(0));
  const width = 242.65;
  const height = 153;
  const content = `q ${width} 0 0 ${height} 0 0 cm /Im0 Do Q`;
  const encoder = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (data: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (body: () => void) => {
    offsets.push(length);
    push(`${offsets.length} 0 obj\n`);
    body();
    push("\nendobj\n");
  };

  push("%PDF-1.4\n");
  object(() => push("<< /Type /Catalog /Pages 2 0 R >>"));
  object(() => push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  object(() =>
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] ` +
        "/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>",
    ),
  );
  object(() => {
    push(
      `<< /Type /XObject /Subtype /Image /Width ${CARD_WIDTH} /Height ${CARD_HEIGHT} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    );
    push(jpeg);
    push("\nendstream");
  });
  object(() => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  const table = length;
  push(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  offsets.forEach((offset) => push(`${String(offset).padStart(10, "0")} 00000 n \n`));
  push(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
