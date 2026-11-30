
import fs from "node:fs";
const d = JSON.parse(fs.readFileSync("seo-plans/keyword-expansion-2026-11-29.json","utf8"));
const items = d.items;
const states = ["alabama","alaska","arizona","arkansas","california","colorado","connecticut","delaware","florida","georgia","hawaii","idaho","illinois","indiana","iowa","kansas","kentucky","louisiana","maine","maryland","massachusetts","michigan","minnesota","mississippi","missouri","montana","nebraska","nevada","new hampshire","new jersey","new mexico","new york","north carolina","north dakota","ohio","oklahoma","oregon","pennsylvania","rhode island","south carolina","south dakota","tennessee","texas","utah","vermont","virginia","washington","west virginia","wisconsin","wyoming"];
const th = items.filter(i=>/take home pay/.test(i.term));
console.log("take-home terms:", th.length);
// states that show up in take-home terms
const hit = {};
for (const t of th) for (const s of states) if (t.term.includes(s)) hit[s]=(hit[s]||0)+1;
console.log("states appearing:", Object.keys(hit).length);
console.log(JSON.stringify(Object.entries(hit).sort((a,b)=>b[1]-a[1])));

// modifier buckets for take home pay calculator family (term must contain "take home pay")
const buckets = {city:[],period:[],amount:[],question:[],grossnet:[],other:[]};
for (const t of th) {
  const x=t.term;
  if (/\b(nyc|new york city|chicago|los angeles|seattle|boston|houston|phoenix|philadelphia|san francisco|denver|atlanta|miami|dallas|austin|nashville|detroit|minneapolis|portland|las vegas|san diego|sacramento|charlotte|raleigh|columbus|indianapolis|milwaukee|baltimore|washington dc|dc)\b/.test(x)) buckets.city.push(x);
  else if (/\b(weekly|biweekly|bi weekly|monthly|semi monthly|daily|annual|hourly|yearly|per week|per month|per year)\b/.test(x)) buckets.period.push(x);
  else if (/\d{2,3},?\d{3}|\d{2,3}k\b/.test(x)) buckets.amount.push(x);
  else if (/^(how|what|does|is|can|when|where|why|which)\b/.test(x) || /\?$/.test(x)) buckets.question.push(x);
  else if (/\bgross\b|\bnet\b|\bvs\b|\bformula\b/.test(x)) buckets.grossnet.push(x);
  else buckets.other.push(x);
}
for (const k of Object.keys(buckets)) { console.log("\n##",k,buckets[k].length); console.log(buckets[k].slice(0,25).join("\n")); }
