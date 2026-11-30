
import fs from "node:fs";
const rows = fs.readFileSync("seo-plans/keyword-candidates-2026-11-29.csv","utf8").split("\n").slice(1).filter(Boolean).map(l=>{const m=l.match(/^"([^"]*)","([^"]*)","([^"]*)","([^"]*)","([^"]*)","?(\d+)"?,"?(\d)"?,"/); return m?{term:m[1],family:m[2],state:m[3],city:m[4],mods:m[5],foreign:+m[7]}:null;}).filter(Boolean);
const us = rows.filter(r=>!r.foreign);
const th = us.filter(r=>r.family==="take-home");
const cities = [...new Set(th.filter(r=>r.city).map(r=>r.city))];
console.log("CITIES:", cities.join(", "));
const periods = [...new Set(th.filter(r=>r.mods.includes("period")).map(r=>r.term))].filter(t=>t.length<60);
console.log("\nPERIOD ("+periods.length+"):"); console.log(periods.slice(0,40).join("\n"));
const amounts = [...new Set(th.filter(r=>r.mods.includes("amount")).map(r=>r.term))].filter(t=>t.length<60);
console.log("\nAMOUNT ("+amounts.length+"):"); console.log(amounts.slice(0,40).join("\n"));
const states = [...new Set(th.filter(r=>r.state).map(r=>r.state))];
console.log("\nSTATES("+states.length+"):", states.join(", "));
