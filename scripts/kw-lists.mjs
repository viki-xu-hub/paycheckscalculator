
import fs from "node:fs";
const lines = fs.readFileSync("seo-plans/keyword-candidates-2026-11-29.csv","utf8").split("\n").slice(1);
const rows = lines.filter(Boolean).map(l => { const m = l.match(/^"([^"]*)","([^"]*)","([^"]*)","([^"]*)","([^"]*)","?(\d+)"?,"?(\d)"?,"([^"]*)"$/); return m ? {term:m[1],family:m[2],state:m[3],city:m[4],mods:m[5],hits:+m[6],foreign:+m[7]} : null; }).filter(Boolean);
const us = rows.filter(r=>!r.foreign);
console.log("== 2027 timing ==");
console.log(us.filter(r=>r.family==="2027-tax-year"&&/when|releas|announc|available|come out|out yet/.test(r.term)).map(r=>r.term).join("\n"));
console.log("\n== 2027 + state ==");
console.log(us.filter(r=>r.family==="2027-tax-year"&&r.state).map(r=>r.term).join("\n"));
console.log("\n== 2027 top by hits ==");
console.log(us.filter(r=>r.family==="2027-tax-year").sort((a,b)=>b.hits-a.hits).slice(0,25).map(r=>r.hits+" "+r.term).join("\n"));
console.log("\n== take-home state top (by hits) ==");
console.log(us.filter(r=>r.family==="take-home"&&r.state).sort((a,b)=>b.hits-a.hits).slice(0,30).map(r=>r.hits+" "+r.term).join("\n"));
console.log("\n== policy top ==");
console.log(us.filter(r=>r.family==="policy").sort((a,b)=>b.hits-a.hits).slice(0,25).map(r=>r.hits+" "+r.term).join("\n"));
