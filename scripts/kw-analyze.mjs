
import fs from "node:fs";
const data = JSON.parse(fs.readFileSync("seo-plans/keyword-expansion-2026-11-29.json", "utf8"));
const items = data.items;
const states = ["alabama","alaska","arizona","arkansas","california","colorado","connecticut","delaware","florida","georgia","hawaii","idaho","illinois","indiana","iowa","kansas","kentucky","louisiana","maine","maryland","massachusetts","michigan","minnesota","mississippi","missouri","montana","nebraska","nevada","new hampshire","new jersey","new mexico","new york","north carolina","north dakota","ohio","oklahoma","oregon","pennsylvania","rhode island","south carolina","south dakota","tennessee","texas","utah","vermont","virginia","washington","west virginia","wisconsin","wyoming"];
const abbr = {ca:"california",ny:"new york",nj:"new jersey",nc:"north carolina",sc:"south carolina",tx:"texas",fl:"florida",il:"illinois",pa:"pennsylvania",oh:"ohio",ga:"georgia",va:"virginia",wa:"washington",ma:"massachusetts",mi:"michigan",co:"colorado",az:"arizona",tn:"tennessee",wi:"wisconsin",ct:"connecticut",or:"oregon",md:"maryland",mn:"minnesota",mo:"missouri",in:"indiana",al:"alabama",ky:"kentucky",ok:"oklahoma",ut:"utah",nv:"nevada",ia:"iowa",ar:"arkansas",ms:"mississippi",ks:"kansas",nm:"new mexico",ne:"nebraska",id:"idaho",hi:"hawaii",nh:"new hampshire",me:"maine",mt:"montana",ri:"rhode island",de:"delaware",sd:"south dakota",nd:"north dakota",wv:"west virginia",vt:"vermont",wy:"wyoming",ak:"alaska",dc:"district of columbia"};
const isState = (t) => {
  for (const s of states) if (t.includes(s)) return s;
  const words = t.split(/[^a-z]+/).filter(Boolean);
  for (const w of words) if (abbr[w]) return abbr[w];
  return null;
};
const yearOf = (t) => (t.match(/\b(20\d\d)\b/) || [])[1] || null;

const foreign = /\b(uk|canada|australia|india|ireland|philippines|singapore|uae|dubai|malaysia|nigeria|kenya|south africa|new zealand|germany|netherlands|ontario|quebec|ontario|texas holdem)\b/;
const usOnly = items.filter(i => !foreign.test(i.term));

console.log("unique", items.length, "us-ish", usOnly.length);
console.log("years", JSON.stringify(usOnly.reduce((a,i)=>{const y=yearOf(i.term); if(y) a[y]=(a[y]||0)+1; return a;},{})));

const stateTerms = usOnly.filter(i => isState(i.term));
console.log("stateTerms", stateTerms.length);
const byState = {};
for (const t of stateTerms) { const s = isState(t.term); byState[s] = (byState[s]||0)+1; }
console.log("top states", JSON.stringify(Object.entries(byState).sort((a,b)=>b[1]-a[1]).slice(0,25)));

console.log("\n=== take home + state samples ===");
console.log(stateTerms.filter(t=>/take home/.test(t.term)).slice(0,40).map(t=>t.term+" ("+t.hits+")").join("\n"));

console.log("\n=== 2027/2028 terms ===");
console.log(usOnly.filter(t=>/202[78]/.test(t.term)).slice(0,60).map(t=>t.term).join("\n"));

console.log("\n=== high-hit terms (>=3) ===");
console.log(usOnly.filter(t=>t.hits>=3).sort((a,b)=>b.hits-a.hits).slice(0,60).map(t=>t.hits+" "+t.term).join("\n"));
