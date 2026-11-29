// Verifies the internal-link rules in seo-plans/internal-link-playbook.md against
// the prerendered HTML from `npm run build`. Run after every build:
//   node scripts/check-internal-links.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const htmlPath = p => `${root}.next/server/app/${p}`;
const data = JSON.parse(readFileSync(`${root}app/data/sales-tax.json`, "utf8"));
const locations = data.locations;
const bySlug = Object.fromEntries(locations.map(l => [l.slug, l]));

const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const read = p => {
  const file = htmlPath(p);
  if (!existsSync(file)) {
    failures.push(`missing prerendered file: ${p}`);
    return "";
  }
  return readFileSync(file, "utf8");
};
const mainHtml = html => {
  const start = html.indexOf("<main>");
  const end = html.indexOf("</main>", start);
  return start >= 0 && end > start ? html.slice(start, end) : html;
};
const internalHrefs = html => [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)]
  .map(m => m[1])
  .filter(h => h.startsWith("/") && !h.startsWith("//"));

const anchor = county => `county-${county.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
const countyOf = city => locations.find(l => l.kind === "county" && l.stateAbbr === city.stateAbbr && l.county === city.county);
const countyHref = city => {
  const page = countyOf(city);
  return page ? `/sales-tax/${page.slug}` : `/sales-tax#${anchor(city.county)}`;
};
const cities = locations.filter(l => l.kind === "city");

/* 1. Homepage: content links, no situation hub, six city pages, budget. */
const home = read("index.html");
const homeMain = mainHtml(home);
// The homepage uses compact site chrome, so the whole page is the budget.
const homeLinks = internalHrefs(home);
check(homeLinks.length <= 45, `homepage internal links = ${homeLinks.length} (max 45)`);
const situationOnHome = homeLinks.filter(h => /-with-(bonus|dependents|child-support)$/.test(h));
check(situationOnHome.length === 0, `homepage still links ${situationOnHome.length} situation pages`);
const featured = ["costa-mesa-ca", "torrance-ca", "ventura-county-ca", "austin-tx", "orange-county-ca", "los-angeles-ca"];
for (const slug of featured) {
  check(homeLinks.includes(`/sales-tax/${slug}`), `homepage missing featured city /sales-tax/${slug}`);
}

/* 2. California pillar: exactly four city pages plus the California hub. */
const ca = mainHtml(read("california-paycheck-calculator.html"));
const caLinkSet = new Set(internalHrefs(ca));
const caCityLinks = [...new Set(internalHrefs(ca).filter(h => h.startsWith("/sales-tax/")))];
const caCities = caCityLinks.map(h => h.replace("/sales-tax/", ""));
check(caCities.length === 4, `California pillar has ${caCities.length} city links (want 4): ${caCities.join(", ")}`);
for (const slug of ["los-angeles-ca", "orange-county-ca", "costa-mesa-ca", "torrance-ca"]) {
  check(caCities.includes(slug), `California pillar missing ${slug}`);
}
check(caLinkSet.has("/california-sales-tax-rates"), "California pillar missing the see-all /california-sales-tax-rates link");

/* 2b. California overview hub links every California city and county page. */
const caHubHtml = mainHtml(read("california-sales-tax-rates.html"));
const caHubLinks = new Set(internalHrefs(caHubHtml));
for (const l of locations.filter(l => l.stateAbbr === "CA")) {
  const href = `/sales-tax/${l.slug}`;
  check(caHubLinks.has(href), `California overview hub missing ${href}`);
}
const salesDirectory = read("sales-tax.html");
check(!salesDirectory.includes('class="calculator'), "/sales-tax still renders a calculator; it should be a directory");
check(salesDirectory.includes("/sales-tax/rate-lookup"), "/sales-tax does not link the address lookup");
const lookupHtml = read("sales-tax/rate-lookup.html");
check(lookupHtml.includes("Look up rate") && lookupHtml.includes("rate-lookup"), "rate lookup page is missing its form");

/* 2c. Six push pages: granular components, effective date, same-state block. */
const pushPages = ["costa-mesa-ca", "torrance-ca", "ventura-county-ca", "austin-tx", "orange-county-ca", "los-angeles-ca"];
for (const slug of pushPages) {
  const html = mainHtml(read(`sales-tax/${slug}.html`));
  const p = bySlug[slug];
  for (const component of p.components ?? []) {
    check(html.includes(component.label), `${slug} missing component "${component.label}"`);
  }
  const clean = html.replace(/<!--.*?-->/g, "");
  check(/Effective (July 1, 2026|2026 city rate table)/.test(clean.replace(/<[^>]+>/g, "")), `${slug} missing effective date`);
  check(clean.includes("More California Sales Tax Rates") || clean.includes("More Texas Sales Tax Rates"), `${slug} missing same-state link block`);
}
check(/Orange County Sales Tax 2026: 7\.75% Rate by City/.test(read("sales-tax/orange-county-ca.html")), "Orange County title not updated");

/* 2d. New pages carry at least 1,500 words of prose. */
const newContentPages = ["san-bernardino-county-ca", "alameda-county-ca", "riverside-county-ca", "houston-tx", "dallas-tx", "san-antonio-tx"];
const plainText = html => html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&[a-z]+;/gi, " ")
  .replace(/\s+/g, " ")
  .trim();
for (const slug of newContentPages) {
  const html = mainHtml(read(`sales-tax/${slug}.html`));
  const prose = [...html.matchAll(/<(h1|h2|h3|p|li|td|th)[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(m => plainText(m[2]))
    .join(" ");
  const words = prose.split(" ").filter(Boolean).length;
  check(words >= 1500, `${slug} has ${words} prose words (want >=1500)`);
}
{
  const prose = [...caHubHtml.matchAll(/<(h1|h2|h3|p|li|td|th|summary)[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(m => plainText(m[2]))
    .join(" ");
  const words = prose.split(" ").filter(Boolean).length;
  check(words >= 1500, `California overview hub has ${words} prose words (want >=1500)`);
}

/* 3. County pages link every published city in the county. */
for (const county of locations.filter(l => l.kind === "county")) {
  const html = mainHtml(read(`sales-tax/${county.slug}.html`));
  const links = internalHrefs(html);
  const published = cities.filter(c => c.county === county.county && c.stateAbbr === county.stateAbbr);
  for (const city of published) {
    check(links.includes(`/sales-tax/${city.slug}`), `county page ${county.slug} does not link city ${city.slug}`);
  }
}

/* 4. Every city page has a county breadcrumb and at least 3 inbound links. */
const inbound = new Map(locations.map(l => [l.slug, new Set()]));
const register = (from, href) => {
  if (!href.startsWith("/sales-tax/")) return;
  const target = href.slice("/sales-tax/".length).split("#")[0];
  if (bySlug[target]) inbound.get(target)?.add(from);
};
for (const l of locations) {
  const html = mainHtml(read(`sales-tax/${l.slug}.html`));
  for (const href of internalHrefs(html)) register(l.slug, href);
}
for (const href of internalHrefs(homeMain)) register("home", href);
for (const href of internalHrefs(mainHtml(read("sales-tax.html")))) register("sales-tax-directory", href);
for (const href of internalHrefs(caHubHtml)) register("california-overview", href);
for (const href of internalHrefs(ca)) register("california-pillar", href);
for (const href of internalHrefs(mainHtml(read("texas-paycheck-calculator.html")))) register("texas-pillar", href);

for (const city of cities) {
  const html = mainHtml(read(`sales-tax/${city.slug}.html`));
  const want = countyHref(city);
  check(internalHrefs(html).includes(want), `city ${city.slug} missing county breadcrumb ${want}`);
  const sources = inbound.get(city.slug);
  check(sources.size >= 3, `city ${city.slug} has ${sources.size} inbound pages (want >=3): ${[...sources].join(", ")}`);
}

/* 5. New-page promotion is temporary and driven by launchedAt.
      A launched page also needs two or three existing same-state links. */
const launched = locations.filter(l => l.launchedAt);
check(launched.length > 0, "no page has launchedAt set, so the 5-day rule is not wired to data");
for (const l of launched) {
  const ageDays = (Date.now() - Date.parse(`${l.launchedAt}T00:00:00Z`)) / 86400000;
  if (ageDays >= 0 && ageDays < 5) {
    check(homeLinks.includes(`/sales-tax/${l.slug}`), `new page ${l.slug} is not on the homepage inside its 5-day window`);
  } else {
    check(!homeLinks.includes(`/sales-tax/${l.slug}`), `expired new page ${l.slug} is still on the homepage`);
  }
  const sameState = locations.filter(o =>
    o.slug !== l.slug && o.stateAbbr === l.stateAbbr && inbound.get(l.slug)?.has(o.slug)
  );
  check(sameState.length >= 2, `new page ${l.slug} has ${sameState.length} same-state links (want >=2): ${sameState.map(o => o.slug).join(", ")}`);
}

if (failures.length) {
  console.error(`FAIL (${failures.length})`);
  for (const f of failures) console.error(" - " + f);
  process.exitCode = 1;
} else {
  console.log("OK: homepage budget, city concentration, county/city hierarchy and inbound minimum all pass.");
  console.log(`homepage internal links: ${homeLinks.length}`);
  console.log(`California pillar city links: ${caCities.length} + /california-sales-tax-rates`);
  console.log(`city pages checked: ${cities.length}`);
}
