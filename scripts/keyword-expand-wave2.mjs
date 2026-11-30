
import fs from "node:fs/promises";
const SEEDS = [
  "2027 standard deduction",
  "2027 w4",
  "2027 paycheck",
  "no tax on overtime",
  "no tax on tips",
  "take home pay by state",
  "paycheck calculator by state",
  "biweekly take home pay calculator",
  "hourly take home pay calculator",
];
const suggest = async (q) => {
  const url = "https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=" + encodeURIComponent(q);
  for (let a = 0; a < 3; a++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error("http " + res.status);
      const d = JSON.parse(await res.text());
      return Array.isArray(d?.[1]) ? d[1] : [];
    } catch { if (a === 2) return []; await new Promise(r => setTimeout(r, 400 * (a + 1))); }
  }
  return [];
};
const jobs = [];
for (const s of SEEDS) {
  jobs.push({ q: s, seed: s, kind: "base" });
  for (const l of "abcdefghijklmnopqrstuvwxyz") jobs.push({ q: s + " " + l, seed: s, kind: "alpha" });
  for (const p of ["how much", "what is", "does", "is"]) jobs.push({ q: p + " " + s, seed: s, kind: "prefix" });
}
const out = []; let i = 0;
await Promise.all(Array.from({ length: 5 }, async () => {
  while (i < jobs.length) {
    const j = jobs[i++];
    for (const t of await suggest(j.q)) out.push({ term: t.toLowerCase().trim(), via: j.q, seed: j.seed, kind: j.kind });
    await new Promise(r => setTimeout(r, 120));
  }
}));
const map = new Map();
for (const o of out) { if (!o.term) continue; const c = map.get(o.term); if (c) c.hits++; else map.set(o.term, { ...o, hits: 1 }); }
const items = [...map.values()];
await fs.writeFile("seo-plans/keyword-expansion-wave2-2026-11-29.json", JSON.stringify({ generatedAt: new Date().toISOString(), queries: jobs.length, items }, null, 1));
const bySeed = {}; for (const it of items) bySeed[it.seed] = (bySeed[it.seed]||0)+1;
console.log(JSON.stringify({ queries: jobs.length, unique: items.length, bySeed }, null, 1));
