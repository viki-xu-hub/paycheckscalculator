
import fs from "node:fs/promises";

const STATES = ["alabama","alaska","arizona","arkansas","california","colorado","connecticut","delaware","florida","georgia","hawaii","idaho","illinois","indiana","iowa","kansas","kentucky","louisiana","maine","maryland","massachusetts","michigan","minnesota","mississippi","missouri","montana","nebraska","nevada","new hampshire","new jersey","new mexico","new york","north carolina","north dakota","ohio","oklahoma","oregon","pennsylvania","rhode island","south carolina","south dakota","tennessee","texas","utah","vermont","virginia","washington","west virginia","wisconsin","wyoming","district of columbia"];

const SEEDS = [
  "take home pay calculator",
  "take home pay",
  "after tax pay calculator",
  "net pay calculator",
  "paycheck calculator",
  "income tax calculator",
  "salary after tax calculator",
  "2027 income tax brackets",
  "2027 tax brackets",
  "2027 paycheck calculator",
];

const PREFIXES = ["how much is", "what is", "does", "is", "how to calculate", "calculate"];

const suggest = async (q) => {
  const url = "https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=" + encodeURIComponent(q);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error("http " + res.status);
      const txt = await res.text();
      const data = JSON.parse(txt);
      return Array.isArray(data?.[1]) ? data[1] : [];
    } catch (e) {
      if (attempt === 2) return [];
      await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  return [];
};

const jobs = [];
const push = (q, seed, kind) => jobs.push({ q, seed, kind });

for (const seed of SEEDS) {
  push(seed, seed, "base");
  for (const letter of "abcdefghijklmnopqrstuvwxyz") push(seed + " " + letter, seed, "alpha");
  for (const p of PREFIXES) push(p + " " + seed, seed, "prefix");
  for (const y of ["2026", "2027", "2028"]) push(seed + " " + y, seed, "year");
}

for (const st of STATES) {
  push("take home pay calculator " + st, "take home pay calculator", "state");
  push(st + " take home pay calculator", "take home pay calculator", "state");
  push(st + " paycheck calculator", "paycheck calculator", "state");
}

const results = [];
let i = 0, done = 0, failed = 0;
const WORKERS = 5;
async function worker() {
  while (i < jobs.length) {
    const job = jobs[i++];
    const sugg = await suggest(job.q);
    if (sugg.length === 0) failed++;
    for (const s of sugg) results.push({ term: s.toLowerCase().trim(), via: job.q, seed: job.seed, kind: job.kind });
    done++;
    if (done % 50 === 0) console.error("progress", done + "/" + jobs.length);
    await new Promise(r => setTimeout(r, 120));
  }
}
await Promise.all(Array.from({ length: WORKERS }, worker));

const seen = new Map();
for (const r of results) {
  if (!r.term) continue;
  const cur = seen.get(r.term);
  if (cur) { cur.hits++; cur.via = cur.via; }
  else seen.set(r.term, { ...r, hits: 1 });
}
const unique = [...seen.values()].sort((a, b) => a.seed.localeCompare(b.seed) || b.hits - a.hits);

await fs.mkdir("seo-plans", { recursive: true });
await fs.writeFile("seo-plans/keyword-expansion-2026-11-29.json", JSON.stringify({ generatedAt: new Date().toISOString(), queries: jobs.length, unique: unique.length, items: unique }, null, 1));
const csv = ["term,seed,kind,hits,via", ...unique.map(u => '"' + [u.term, u.seed, u.kind, u.hits, u.via].join('","') + '"')].join("\n");
await fs.writeFile("seo-plans/keyword-expansion-2026-11-29.csv", csv);

const bySeed = {};
for (const u of unique) bySeed[u.seed] = (bySeed[u.seed] || 0) + 1;
console.log(JSON.stringify({ queries: jobs.length, failed, unique: unique.length, bySeed }, null, 1));
