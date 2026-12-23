#!/usr/bin/env node
/**
 * Converts the extracted deck text (Armaan_Portfolio_Kit/case_studies/<id>/content.json)
 * into a clean, typed "source outline" the case engine can render:
 *   src/content/cases/source/<slug>.json
 *
 * - Text is kept verbatim. Only navigation chrome (page counters, "Contents" buttons,
 *   motif labels such as "CHECKOUT") is removed.
 * - Links between slides become the branch graph (choices, "choose again", compare).
 * - Source citations and URLs are pulled out of the speaker notes.
 *
 * The PPTX remains the authority: re-run this after editing the decks, then review.
 * Usage: node scripts/convert-cases.mjs [path/to/Armaan_Portfolio_Kit]
 */
import fs from "node:fs";
import path from "node:path";

const kit = path.resolve(process.argv[2] || "Armaan_Portfolio_Kit");
const root = path.join(kit, "case_studies");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const outDir = path.resolve("src/content/cases/source");
fs.mkdirSync(outDir, { recursive: true });

const slugOf = (id) => id.toLowerCase().replace(/_/g, "-");
const clean = (t) => (t || "").replace(/\s+/g, " ").trim();

const COUNTER = /\b(\d{2})\s*(\/|OF)\s*(\d{2})\b/i;
const CHROME = new Set(
  [
    "EXIT", "CHECKOUT", "PAID", "LANDED", "SAFETY CARD", "Click to reveal each finding", "Click to reveal each step",
    "Select a route", "Your route", "Armaan Bhargava", "Presented by Armaan Bhargava", "Presented by",
  ].map((s) => s.toLowerCase()),
);
const NAV = /^(contents|cover|next|card index|factory map|fridge door|back to the tray|shopping list|table of contents)$/i;

function splitNotes(raw) {
  const notes = clean(raw);
  if (!notes) return { cue: "", sources: [] };
  const srcIdx = notes.search(/\bSources?:?\s/);
  let cue = srcIdx >= 0 ? notes.slice(0, srcIdx) : notes;
  cue = cue.replace(/^Notes\s+/, "").replace(/^Presenter cue:\s*/, "").replace(/^TITLE\.\s*/, "").trim();
  let src = srcIdx >= 0 ? notes.slice(srcIdx).replace(/^Sources?:?\s*/, "") : "";
  src = src.split(/\s(Images?:|Map and route icons|CANVA TIP|Calculation:)/)[0];
  const sources = [];
  const re = /(https?:\/\/[^\s;]+)/g;
  let last = 0;
  let m;
  while ((m = re.exec(src))) {
    const label = clean(src.slice(last, m.index)).replace(/[;,]\s*$/, "");
    sources.push({ label: label || new URL(m[1]).hostname, url: m[1].replace(/[.,)]+$/, "") });
    last = m.index + m[0].length;
  }
  const tail = clean(src.slice(last)).replace(/^[;,.]\s*/, "");
  if (tail) for (const part of tail.split(/\s•\s|(?<=\.)\s(?=[A-Z])/)) if (clean(part).length > 3) sources.push({ label: clean(part) });
  // merge labels that are just continuations (e.g. "; https://...")
  return { cue, sources: sources.filter((s, i, a) => a.findIndex((x) => x.label === s.label && x.url === s.url) === i) };
}

const index = [];
for (const entry of manifest) {
  const d = JSON.parse(fs.readFileSync(path.join(kit, entry.text), "utf8"));
  const company = clean(d.slides[0].content.map((c) => c.text).filter(Boolean)[1] || entry.id);
  const brandWords = new Set([entry.id.split("_").slice(1).join(" ").toUpperCase(), company.toUpperCase()]);
  const slides = d.slides.map((s) => {
    let kicker = "";
    const items = [];
    const links = [];
    for (const c of s.content) {
      let t = clean(c.text);
      if (c.target_slide) {
        if (!t || /^p(age)?\.? ?\d+$/i.test(t) || /^station \d+$/i.test(t)) continue;
        if (NAV.test(t) || brandWords.has(t.toUpperCase()) || /^(ZARA INDIA|SAPPHIRE FOODS|RELIANCE RETAIL)$/i.test(t)) continue;
        if (c.target_slide === s.slide) continue;
        if (!links.some((l) => l.label === t && l.to === c.target_slide)) links.push({ label: t, to: c.target_slide });
        continue;
      }
      if (!t) continue;
      if (COUNTER.test(t)) {
        const rest = clean(t.replace(COUNTER, "").replace(/^(AISLE|PANEL|STATION|INSPECTION)\b/i, "").replace(/[/\s]+$/, "").replace(/^[/\s]+/, ""));
        const tidy = rest.replace(/^SAFETY CARD\s*\|?\s*/i, "").replace(/\s*\|?\s*(AISLE|PANEL|STATION|INSPECTION)$/i, "").trim();
        if (tidy && !brandWords.has(rest.toUpperCase()) && !CHROME.has(tidy.toLowerCase())) kicker = kicker || tidy;
        continue;
      }
      if (CHROME.has(t.toLowerCase())) continue;
      if (brandWords.has(t.toUpperCase()) && s.slide > 1) continue;
      items.push(t);
    }
    const { cue, sources } = splitNotes(s.speaker_notes);
    return { n: s.slide, kicker, items, links, cue, sources };
  });

  // Choice slide: the one that "choose again / try again / revisit" links point back to;
  // otherwise the slide whose links are lettered A, B, C.
  const backRefs = new Map();
  for (const s of slides) for (const l of s.links) if (/^(choose again|try again|revisit)/i.test(l.label)) backRefs.set(l.to, (backRefs.get(l.to) || 0) + 1);
  const best = [...backRefs.entries()].sort((a, b) => b[1] - a[1])[0];
  const choice = (best && slides.find((s) => s.n === best[0])) || slides.find((s) => s.links.filter((l) => /^(EXIT )?[A-C]$/.test(l.label)).length >= 3);
  let options = [];
  if (choice) {
    // A new option starts at a letter label (A/B/C) or when the link target changes.
    const groups = [];
    for (const l of choice.links) {
      if (/^(compare|choose again|try again|revisit|review)/i.test(l.label)) continue;
      const cur = groups[groups.length - 1];
      const isLetter = /^(EXIT )?[A-C]$/.test(l.label);
      if (!cur || cur.to !== l.to || (isLetter && cur.labels.some((x) => /^(EXIT )?[A-C]$/.test(x)))) groups.push({ to: l.to, labels: [l.label] });
      else cur.labels.push(l.label);
    }
    let k = 0;
    for (const { to, labels } of groups) {
      const letter = labels.find((x) => /^(EXIT )?[A-C]$/.test(x))?.slice(-1) || "ABC"[k];
      const text = labels.filter((x) => !/^(EXIT )?[A-C]$/.test(x) && !/^(choose|open|use exit) [A-C]$/i.test(x));
      options.push({ letter, title: text[0] || `Option ${letter}`, detail: text[1] || "", to });
      k++;
    }
  }
  // Asian Paints: every option opens the same shared comparison.
  const sharedOutcome = options.length > 0 && new Set(options.map((o) => o.to)).size === 1;

  const s1 = slides[0];
  const question = s1.items.find((t) => /\?$/.test(t)) || s1.items[2] || "";
  const period = (s1.items.join(" ").match(/\b(Q[1-4] )?FY\d{2}\b/) || [""])[0];
  const out = {
    id: entry.id,
    slug: slugOf(entry.id),
    motif: entry.motif,
    slideCount: slides.length,
    company,
    question,
    period,
    choiceSlide: choice?.n ?? null,
    options,
    sharedOutcome,
    slides,
  };
  fs.writeFileSync(path.join(outDir, `${out.slug}.json`), JSON.stringify(out, null, 2) + "\n");
  index.push({ slug: out.slug, company, question, period, options: options.length, sharedOutcome, choice: out.choiceSlide });
}
console.table(index);
