
import fs from "node:fs";

const w1 = JSON.parse(fs.readFileSync("seo-plans/keyword-expansion-2026-11-29.json","utf8")).items;
const w2 = JSON.parse(fs.readFileSync("seo-plans/keyword-expansion-wave2-2026-11-29.json","utf8")).items;

const map = new Map();
for (const it of [...w1, ...w2]) {
  if (!it.term) continue;
  const cur = map.get(it.term);
  if (cur) { cur.hits += 1; cur.seeds.add(it.seed); }
  else map.set(it.term, { term: it.term, hits: 1, seeds: new Set([it.seed]) });
}

const STATES = ["alabama","alaska","arizona","arkansas","california","colorado","connecticut","delaware","florida","georgia","hawaii","idaho","illinois","indiana","iowa","kansas","kentucky","louisiana","maine","maryland","massachusetts","michigan","minnesota","mississippi","missouri","montana","nebraska","nevada","new hampshire","new jersey","new mexico","new york","north carolina","north dakota","ohio","oklahoma","oregon","pennsylvania","rhode island","south carolina","south dakota","tennessee","texas","utah","vermont","virginia","washington","west virginia","wisconsin","wyoming"];
const CITIES = ["nyc","new york city","los angeles","chicago","houston","phoenix","philadelphia","san antonio","san diego","dallas","san jose","austin","jacksonville","columbus","charlotte","indianapolis","seattle","denver","boston","nashville","detroit","portland","las vegas","memphis","louisville","baltimore","milwaukee","albuquerque","tucson","fresno","sacramento","kansas city","atlanta","miami","raleigh","omaha","minneapolis","cleveland","pittsburgh","st louis","salt lake city","washington dc","dc","sf","bay area"];
const FOREIGN = /\b(uk|united kingdom|canada|australia|australian|india|ireland|philippines|singapore|uae|dubai|malaysia|nigeria|kenya|south africa|new zealand|germany|netherlands|ontario|quebec|alberta|bc|victoria|yukon|korea|nz|ireland|scotland|wales|hindi|adalah|dpr)\b/;

const rows = [];
for (const v of map.values()) {
  const t = v.term;
  const foreign = FOREIGN.test(t);
  const family = /take home|take-home|bring home/.test(t) ? "take-home"
    : /2027/.test(t) ? "2027-tax-year"
    : /no tax on (overtime|tips)/.test(t) ? "policy"
    : /by state|between states|state comparison|state and federal/.test(t) ? "by-state"
    : /2028/.test(t) ? "2028-tax-year"
    : "adjacent";
  const state = STATES.find(s => t.includes(s)) || "";
  const city = CITIES.find(c => new RegExp("\\b" + c.replace(/ /g, "\\s") + "\\b").test(t)) || "";
  const mods = [];
  if (state) mods.push("state");
  if (city) mods.push("city");
  if (/\b(weekly|biweekly|bi weekly|bi-weekly|monthly|semi monthly|semimonthly|daily|annual|yearly|hourly|per week|per month|per year)\b/.test(t)) mods.push("period");
  if (/\b\d{2,3},?\d{3}\b|\b\d{2,3}\s?k\b/.test(t)) mods.push("amount");
  if (/^(how|what|does|is|can|when|where|why|which|are|do|will)\b/.test(t)) mods.push("question");
  if (/\bvs\b|compare|comparison|between/.test(t)) mods.push("comparison");
  if (/\b(gross|net|formula|meaning|definition)\b/.test(t)) mods.push("definition");
  rows.push({ term: t, family, state, city, mods: mods.join("|"), hits: v.hits, foreign: foreign ? 1 : 0, seeds: [...v.seeds].join(";") });
}

rows.sort((a,b)=> a.foreign-b.foreign || a.family.localeCompare(b.family) || b.hits-a.hits);
const header = "term,family,state,city,mods,hits,foreign,seeds";
const csv = [header, ...rows.map(r => '"' + [r.term, r.family, r.state, r.city, r.mods, r.hits, r.foreign, r.seeds].join('","') + '"')].join("\n");
fs.writeFileSync("seo-plans/keyword-candidates-2026-11-29.csv", csv);

const us = rows.filter(r=>!r.foreign);
const fam = {};
for (const r of us) fam[r.family] = (fam[r.family]||0)+1;
console.log("total", rows.length, "us", us.length, JSON.stringify(fam));
const stateRows = us.filter(r=>r.family==="take-home" && r.state);
console.log("take-home w/ state:", stateRows.length, "states:", new Set(stateRows.map(r=>r.state)).size);
console.log("take-home w/ city:", us.filter(r=>r.family==="take-home"&&r.city).length);
console.log("take-home w/ period:", us.filter(r=>r.family==="take-home"&&r.mods.includes("period")).length);
console.log("take-home w/ amount:", us.filter(r=>r.family==="take-home"&&r.mods.includes("amount")).length);
console.log("take-home w/ question:", us.filter(r=>r.family==="take-home"&&r.mods.includes("question")).length);
console.log("2027 w/ state:", us.filter(r=>r.family==="2027-tax-year"&&r.state).length);
console.log("2027 filing-status:", us.filter(r=>r.family==="2027-tax-year"&&/married|single|head of household|mfj|over 65|joint/.test(r.term)).length);
console.log("2027 timing:", us.filter(r=>r.family==="2027-tax-year"&&/when|release|announc|out|available/.test(r.term)).length);
