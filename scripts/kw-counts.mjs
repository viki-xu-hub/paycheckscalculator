
import fs from "node:fs";
const rows = fs.readFileSync("seo-plans/keyword-candidates-2026-11-29.csv","utf8").split("\n").slice(1).filter(Boolean).map(l=>{const m=l.match(/^"([^"]*)","([^"]*)"/); return {term:m[1], family:m[2]};});
const us = rows;
const has = (re) => us.filter(r=>re.test(r.term)).length;
console.log("2027+paycheck", has(/2027.*paycheck|paycheck.*2027/));
console.log("2027+standard deduction", has(/2027.*standard deduction/));
console.log("2027+w4", has(/2027.*w4/));
console.log("2027+bracket", has(/2027.*bracket/));
console.log("2027 tax calendar/3 paycheck", has(/2027.*(3|three|extra|triple).*paycheck|2027 paycheck calendar/));
console.log("2026 mentions", has(/\b2026\b/));
console.log("2025 mentions", has(/\b2025\b/));
