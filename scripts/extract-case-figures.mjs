// Extracts the content images from each case deck (source.pptx) into public/cases/<slug>/
// and writes src/content/cases/figures.json, keyed by case slug and slide number.
//
//   node scripts/extract-case-figures.mjs
//
// Images were confirmed cleared for public use by Armaan on 23 Dec 2026.
// Decorative strips, icons and route markers are skipped; alt text comes from each picture's
// name in the deck. Never point this script at private_sources/.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KIT = path.join(ROOT, "Armaan_Portfolio_Kit", "case_studies");
const OUT_IMG = path.join(ROOT, "public", "cases");
const OUT_JSON = path.join(ROOT, "src", "content", "cases", "figures.json");

const slugs = {
  "01_Zomato": "01-zomato", "02_Zara": "02-zara", "03_Sapphire_Foods": "03-sapphire-foods",
  "04_Reliance_Retail": "04-reliance-retail", "05_Asian_Paints": "05-asian-paints", "06_DMart": "06-dmart",
  "07_IndiGo": "07-indigo", "08_Maruti_Suzuki": "08-maruti-suzuki", "09_Swiggy": "09-swiggy", "10_Titan": "10-titan",
};
// Decorative strips, Zomato route markers/icons, and blank hangtag shapes (their text was layered on top in PowerPoint).
const SKIP = /^(original road|red gingham tablecloth|route preview|stop marker|decision stop|destination|hangtag \d+)$|rider$|icon \d+$/i;
const MIN_AREA = 0.02;
/** Full-slide artwork used as backgrounds: crop the illustrated part (fractions of width). */
const BACKGROUNDS = {
  "01_Zomato": {
    1: { media: "start.png", alt: "Illustration of a delivery rider on a yellow scooter on a Delhi street", crop: [0.42, 1] },
    12: { media: "end.png", alt: "Illustration of a delivery rider handing an order to a customer at her door", crop: [0.42, 1] },
  },
};

const attr = (s, re) => (s.match(re) || [])[1];
const out = {};
fs.rmSync(OUT_IMG, { recursive: true, force: true });

for (const [dir, slug] of Object.entries(slugs)) {
  const pptx = path.join(KIT, dir, "source.pptx");
  if (!fs.existsSync(pptx)) continue;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "deck-"));
  const TAR = process.platform === "win32" ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar";
  execFileSync(TAR, ["-xf", pptx, "-C", tmp]);
  const ppt = path.join(tmp, "ppt");
  const pres = fs.readFileSync(path.join(ppt, "presentation.xml"), "utf8");
  const W = +attr(pres, /<p:sldSz cx="(\d+)"/);
  const H = +attr(pres, /<p:sldSz cx="\d+" cy="(\d+)"/);
  const deck = {};
  const done = new Map();

  const save = async (media, alt, crop) => {
    const key = media + (crop ? crop.join() : "");
    if (done.has(key)) return { ...done.get(key), alt };
    const src = path.join(ppt, "media", media);
    let img = sharp(src);
    if (crop) {
      const m = await img.metadata();
      const left = Math.round(m.width * crop[0]);
      img = img.extract({ left, top: 0, width: Math.round(m.width * crop[1]) - left, height: m.height });
    }
    const name = `${path.parse(media).name}${crop ? "-crop" : ""}.webp`;
    fs.mkdirSync(path.join(OUT_IMG, slug), { recursive: true });
    const info = await img.resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(OUT_IMG, slug, name));
    const fig = { src: `/cases/${slug}/${name}`, alt, w: info.width, h: info.height };
    done.set(key, fig);
    return fig;
  };

  // Slide order comes from presentation.xml's slide list, not from the XML file names
  // (slide12.xml is not necessarily the 12th slide).
  const presRels = fs.readFileSync(path.join(ppt, "_rels", "presentation.xml.rels"), "utf8");
  const relTarget = Object.fromEntries([...presRels.matchAll(/<Relationship [^>]*>/g)].map((m) => [attr(m[0], /Id="([^"]+)"/), attr(m[0], /Target="([^"]+)"/)]));
  const ordered = [...pres.matchAll(/<p:sldId [^>]*r:id="([^"]+)"/g)].map((m) => path.basename(relTarget[m[1]]));
  for (const [idx, f] of ordered.entries()) {
    const n = idx + 1;
    const xml = fs.readFileSync(path.join(ppt, "slides", f), "utf8");
    const rx = fs.readFileSync(path.join(ppt, "slides", "_rels", f + ".rels"), "utf8");
    const rels = Object.fromEntries([...rx.matchAll(/<Relationship [^>]*>/g)].map((m) => [attr(m[0], /Id="([^"]+)"/), attr(m[0], /Target="([^"]+)"/)]));
    const pics = [];
    for (const [, p] of xml.matchAll(/<p:pic>([\s\S]*?)<\/p:pic>/g)) {
      const name = attr(p, /<p:cNvPr [^>]*name="([^"]*)"/) ?? "";
      const emb = attr(p, /r:embed="([^"]+)"/);
      const x = +attr(p, /<a:off x="(-?\d+)"/) / W;
      const w = +attr(p, /<a:ext cx="(\d+)"/) / W;
      const h = +attr(p, /<a:ext cx="\d+" cy="(\d+)"/) / H;
      if (!emb || !rels[emb] || SKIP.test(name) || w * h < MIN_AREA) continue;
      pics.push({ name, x, media: path.basename(rels[emb]) });
    }
    pics.sort((a, b) => a.x - b.x);
    const bg = BACKGROUNDS[dir]?.[n];
    const figs = [];
    if (bg) figs.push(await save(bg.media, bg.alt, bg.crop));
    for (const p of pics) figs.push(await save(p.media, p.name));
    if (!figs.length) continue;
    // Three side-by-side pictures labelled "Look A/B/C" or on the decision slide map to options A/B/C.
    deck[n] = figs;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  if (Object.keys(deck).length) out[slug] = deck;
  console.log(slug, Object.keys(deck).length, "slides with figures");
}

fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 1) + "\n");
console.log("wrote", path.relative(ROOT, OUT_JSON));
