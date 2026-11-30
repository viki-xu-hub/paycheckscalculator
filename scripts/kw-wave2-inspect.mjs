
import fs from "node:fs";
const w2 = JSON.parse(fs.readFileSync("seo-plans/keyword-expansion-wave2-2026-11-29.json","utf8")).items;
const w1 = JSON.parse(fs.readFileSync("seo-plans/keyword-expansion-2026-11-29.json","utf8")).items;
const bySeed = {};
for (const i of w2) (bySeed[i.seed] ||= []).push(i.term);
for (const [s, arr] of Object.entries(bySeed)) {
  console.log("\n### " + s + " (" + arr.length + ")");
  console.log([...new Set(arr)].slice(0, 18).join("\n"));
}
const w1set = new Set(w1.map(i=>i.term));
const novel = [...new Set(w2.map(i=>i.term))].filter(t=>!w1set.has(t));
console.log("\n\nNOVEL (not in wave1):", novel.length);
console.log(novel.slice(0,40).join("\n"));
