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
const mark = `<svg width="84" viewBox="142 15 185 208"><path fill="#fff" fill-rule="evenodd" d="${path("BRAND_INK_PATH")}"/><path fill="#c4822b" fill-rule="evenodd" d="${path("BRAND_GOLD_PATH")}"/></svg>`;

const page = (brand, body) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400&family=Montserrat:wght@300&family=Plus+Jakarta+Sans:wght@400;600&display=block">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#081d48;color:#fff;font-family:"Plus Jakarta Sans"}
.flag{position:absolute;inset:0 0 auto;height:12px;background:linear-gradient(90deg,#007fff 0 40%,#f7d618 40% 46%,#ce1021 46% 54%,#f7d618 54% 60%,#007fff 60%)}
.brand{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:22px;font:300 27px Montserrat;letter-spacing:.2em;text-transform:uppercase}
.text{position:absolute;left:64px;bottom:60px;width:660px}
h1{text-wrap:balance}.globe + .text{width:590px}
h1{font:400 78px/1.06 Fraunces;letter-spacing:-.015em}
p{margin-top:24px;font-size:31px;line-height:1.35;color:#c9d3ea}
.gold{color:#e0a352}
.globe{position:absolute;width:760px;right:-130px;top:-40px}
.face{position:absolute;right:84px;top:92px;width:340px;height:460px;object-fit:cover;border-radius:34px;outline:6px solid #c4822b;outline-offset:8px}
</style><div class="flag"></div><div class="brand">${mark}${brand}</div>${body}`;

const work = mkdtempSync(join(tmpdir(), "share-"));
try {
  for (const locale of ["fr", "en"]) {
    const m = JSON.parse(readFileSync(join(root, `src/messages/${locale}.json`), "utf8"));
    const images = {
      accueil: `<img class="globe" src="${image("globe-full-dark.webp", "webp")}">
        <div class="text"><h1>${m.Home.hero.titleLines.join(" ")}</h1><p>${m.Metadata.share}</p></div>`,
      pitch: `<img class="face" src="${image("pitch/matondo-portrait.jpg", "jpeg")}">
        <div class="text"><p class="gold">${m.Pitch.title}</p><h1 style="margin-top:14px;font-size:70px">Noellie Matondo Kuanzambi</h1><p>${m.Pitch.winner.label}</p></div>`,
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
