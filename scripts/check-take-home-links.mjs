// Verifies the take-home launch: titles, the 50-state hub table, the ten
// $80,000 worked examples, and at least two contextual inbound links per state page.
// Run after `npm run build`:
//   node scripts/check-take-home-links.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const html = p => {
  const file = `${root}.next/server/app/${p}`;
  if (!existsSync(file)) throw new Error(`missing prerendered file: ${p}`);
  return readFileSync(file, "utf8");
};
const title = h => (h.match(/<title>([^<]*)<\/title>/) || [])[1] ?? "";
const text = h => h
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/&#x27;/g, "'")
  .replace(/&nbsp;/g, " ")
  .replace(/\s+/g, " ")
  .trim();
const hrefs = h => [...h.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);

const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const states = JSON.parse(readFileSync(`${root}app/data/states.json`, "utf8"))
  .filter(s => s.abbr !== "DC" && s.abbr !== "NYC");

const home = html("index.html");
const homeTitle = title(home).toLowerCase();
check(!homeTitle.includes("take-home") && !homeTitle.includes("take home"), `homepage title still owns a take-home phrase: ${title(home)}`);
check(homeTitle.includes("paycheck calculator"), `homepage title lost the paycheck-calculator head term: ${title(home)}`);

const calculator = html("take-home-pay-calculator.html");
const calculatorTitle = title(calculator).toLowerCase();
check(calculatorTitle.includes("take-home pay calculator"), `take-home page title is not the primary phrase: ${title(calculator)}`);
check(text(calculator).includes("$75,000 a Year: Take-Home Pay by Pay Period"), "take-home page is missing the pay-period conversion table");
check(text(calculator).includes("$50k, $75k, $100k, and $150k Take-Home Pay"), "take-home page is missing the salary table");
check(text(calculator).includes("What Is Take-Home Pay?"), "take-home page is missing the definition section");
check(text(calculator).includes("How to Calculate Take-Home Pay"), "take-home page is missing the how-to section");
check(calculator.includes("Calculate from") && calculator.includes("Hourly rate"), "take-home calculator is missing the salary/hourly toggle");
check(calculator.includes("401(k) contribution"), "take-home calculator is missing the 401(k) field");

const netPay = html("net-pay-calculator.html");
const netTitle = title(netPay).toLowerCase();
check(netTitle.includes("net pay") && !netTitle.includes("calculator"), `net-pay page still reads as a calculator: ${title(netPay)}`);
check(!netPay.includes('class="calculator'), "net-pay page still renders the interactive calculator");
check(text(netPay).includes("What Is Net Pay?"), "net-pay page is missing the definition H1");

const hub = html("take-home-pay-by-state.html");
const hubTitle = title(hub).toLowerCase();
check(hubTitle.includes("take-home pay by state"), `hub title is wrong: ${title(hub)}`);
const hubTable = (hub.match(/<table>[\s\S]*?<\/table>/) || [""])[0];
const hubRows = (hubTable.match(/<tr>/g) || []).length;
check(hubRows === 51, `hub table has ${hubRows} rows including the header (want 51)`);
for (const s of states) {
  check(hubTable.includes(`href="/${s.slug}"`), `hub table is missing ${s.name} (${s.slug})`);
}

const detailCodes = ["NC", "NJ", "CA", "NY", "TX", "FL", "IL", "GA", "WA", "OH"];
for (const s of states.filter(x => detailCodes.includes(x.abbr))) {
  const page = html(`${s.slug}.html`);
  const pageTitle = title(page).toLowerCase();
  check(pageTitle.includes("take-home"), `${s.name} title is missing take-home: ${title(page)}`);
  const pageText = text(page);
  check(pageText.includes("$80,000 Salary") || pageText.includes("80,000 Salary"), `${s.name} is missing the $80,000 worked example`);
  check(pageText.includes("Biweekly ( 26 checks)") || pageText.includes("Biweekly (26 checks)"), `${s.name} is missing the biweekly row`);
  check(hrefs(page).includes("/take-home-pay-by-state"), `${s.name} does not link the 50-state hub`);
  check(hrefs(page).includes("/take-home-pay-calculator"), `${s.name} does not link the take-home calculator`);
}

// Contextual inbound sources, not the site-wide footer: the hub and the state
// directory should both link every state page.
const sources = [
  ["take-home hub", hrefs(hub)],
  ["state directory", hrefs(html("state-paycheck-calculators.html"))],
  ["take-home calculator", hrefs(calculator)],
  ["net pay definition", hrefs(netPay)],
];
for (const s of states) {
  const inbound = sources.filter(([, links]) => links.includes(`/${s.slug}`)).map(([name]) => name);
  check(inbound.length >= 2, `${s.name} has ${inbound.length} contextual inbound links (want >=2): ${inbound.join(", ")}`);
}

if (failures.length) {
  console.error(`FAIL (${failures.length})`);
  for (const f of failures) console.error(" - " + f);
  process.exitCode = 1;
} else {
  console.log("OK: take-home titles, 50-state hub, ten $80k examples and inbound minimum all pass.");
  console.log(`hub table rows: ${hubRows - 1} states`);
  console.log(`state pages with $80k example: ${detailCodes.length}`);
}
