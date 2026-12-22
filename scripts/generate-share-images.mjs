/**
 * Aperçus de partage (WhatsApp, Facebook, LinkedIn…) : public/og/<image>-<langue>.jpg, 1200 × 630.
 * Dessinés avec les polices, les textes et les images du site, puis versionnés.
 *
 *   node scripts/generate-share-images.mjs        (Chrome installé ; CHROME=/chemin au besoin)
 *
 * WhatsApp garde longtemps un aperçu : après un changement, incrémenter SHARE_VERSION dans
 * src/lib/seo/metadata.ts.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const chrome = process.env.CHROME ?? "google-chrome";
const image = (path, type) =>
  `data:image/${type};base64,${readFileSync(join(root, "public/images", path)).toString("base64")}`;

const source = readFileSync(join(root, "src/components/layout/brand-mark.tsx"), "utf8");
const path = (name) => source.match(new RegExp(`${name} =\\s*"([^"]+)"`))[1];
const mark = `<svg width="72" viewBox="142 15 185 208"><path fill="#081d48" fill-rule="evenodd" d="${path("BRAND_INK_PATH")}"/><path fill="#c4822b" fill-rule="evenodd" d="${path("BRAND_GOLD_PATH")}"/></svg>`;

const page = (brand, body) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gloock&family=Figtree:wght@600&family=Montserrat:wght@300&display=block">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#3b9bff;color:#081d48;font-family:Figtree}
.sun{position:absolute;right:-90px;top:-120px;width:420px;height:420px;border-radius:50%;background:#f7d618}
.brand{position:absolute;left:56px;top:50px;display:flex;align-items:center;gap:20px;font:300 23px Montserrat;letter-spacing:.2em;text-transform:uppercase}
h1{position:absolute;left:56px;top:196px;width:640px;font:400 94px/.95 Gloock;letter-spacing:-.025em}
.photo{position:absolute;right:20px;top:26px;width:500px;height:500px;border-radius:50%;object-fit:cover;object-position:50% 40%}
.strip{position:absolute;inset:auto 0 0;height:126px;padding:0 56px;display:flex;align-items:center;background:#f7d618;font-size:28px;line-height:1.3;font-weight:600}
</style><div class="sun"></div><div class="brand">${mark}${brand}</div>${body}`;

const work = mkdtempSync(join(tmpdir(), "share-"));
try {
  for (const locale of ["fr", "en"]) {
    const m = JSON.parse(readFileSync(join(root, `src/messages/${locale}.json`), "utf8"));
    const images = {
      accueil: `<img class="photo" src="${image("projet.jpg", "jpeg")}">
        <h1>${m.Home.hero.titleLines.join("<br>")}</h1><p class="strip">${m.Metadata.share}</p>`,
      pitch: `<img class="photo" src="${image("pitch/matondo-portrait.jpg", "jpeg")}">
        <h1 style="font-size:82px">Noellie Matondo Kuanzambi</h1><p class="strip">${m.Pitch.winner.label}. ${m.Pitch.title}</p>`,
    };
    for (const [name, body] of Object.entries(images)) {
      const html = join(work, "page.html");
      const png = join(work, "page.png");
      writeFileSync(html, page(m.Brand.name, body));
      execFileSync(
        chrome,
        [
          "--headless",
          "--hide-scrollbars",
          "--window-size=1200,630",
          "--virtual-time-budget=8000",
          `--user-data-dir=${join(work, "profile")}`,
          `--screenshot=${png}`,
          `file://${html}`,
        ],
        { stdio: "ignore" },
      );
      await sharp(png)
        .resize(1200, 630)
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(join(root, `public/og/${name}-${locale}.jpg`));
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
