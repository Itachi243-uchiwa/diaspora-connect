// Génère src/features/home/globe/land-points.ts : points des terres émergées sur une sphère de
// Fibonacci, avec l'Afrique et la RDC marquées. À relancer seulement si la densité change.
import { readFileSync, writeFileSync } from "node:fs";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";

const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/countries-110m.json", import.meta.url)));
const countries = feature(topo, topo.objects.countries).features;
const DRC = countries.find((c) => c.properties.name === "Dem. Rep. Congo");
const AFRICA = new Set(["Algeria","Angola","Benin","Botswana","Burkina Faso","Burundi","Cameroon","Central African Rep.","Chad","Congo","Côte d'Ivoire","Dem. Rep. Congo","Djibouti","Egypt","Eq. Guinea","Eritrea","eSwatini","Ethiopia","Gabon","Gambia","Ghana","Guinea","Guinea-Bissau","Kenya","Lesotho","Liberia","Libya","Madagascar","Malawi","Mali","Mauritania","Morocco","Mozambique","Namibia","Niger","Nigeria","Rwanda","S. Sudan","Senegal","Sierra Leone","Somalia","Somaliland","South Africa","Sudan","Tanzania","Togo","Tunisia","Uganda","W. Sahara","Zambia","Zimbabwe"]);

const N = 16000;
const golden = Math.PI * (3 - Math.sqrt(5));
const out = [];
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2;
  const theta = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lon = ((((theta * 180) / Math.PI) % 360) + 540) % 360 - 180;
  const point = [lon, lat];
  if (lat < -60) continue; // pas d'Antarctique : il écraserait le bas du globe
  const country = countries.find((c) => geoContains(c, point));
  if (!country) continue;
  const kind = country === DRC ? 2 : AFRICA.has(country.properties.name) ? 1 : 0;
  out.push(Math.round(lat * 10), Math.round(lon * 10), kind);
}
writeFileSync(
  new URL("../src/features/home/globe/land-points.ts", import.meta.url),
  `// Généré par scripts/generate-globe-points.mjs — ne pas modifier à la main.\n` +
    `// Triplets [latitude×10, longitude×10, type] — type : 0 terre, 1 Afrique, 2 RDC.\n` +
    `export const LAND_POINTS = new Int16Array([${out.join(",")}]);\n`,
);
console.log(`${out.length / 3} points, dont RDC : ${out.filter((v, i) => i % 3 === 2 && v === 2).length}`);
