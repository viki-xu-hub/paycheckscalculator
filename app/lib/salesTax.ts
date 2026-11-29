import salesTaxRaw from "../data/sales-tax.json";
import ohioRaw from "../data/ohio-sales-tax.json";
import stateRaw from "../data/state-sales-tax.json";

export type RateRow = { name: string; rate: number };
export type RateComponent = { label: string; rate: number };

export type SalesTaxLocation = {
  slug: string;
  name: string;
  short: string;
  kind: "city" | "county";
  state: string;
  stateAbbr: string;
  rate: number;
  stateBase: number;
  district: number;
  county: string;
  countyRate: number | null;
  effective: string;
  lead: string;
  notes: string[];
  nearby: RateRow[];
  cities?: RateRow[];
  components?: RateComponent[];
  src: { agency: string; agencyShort: string; agencyUrl: string; table: string };
  /** ISO date a page went live. New pages get a short homepage promotion. */
  launchedAt?: string;
  /** Same-state pages that explicitly link this page from their body copy. */
  spotlight?: string[];
};

export type OhioSalesTax = {
  state: string;
  stateBase: number;
  effective: string;
  agency: string;
  agencyShort: string;
  agencyUrl: string;
  table: string;
  counties: RateRow[];
  transitAreas: RateRow[];
};

export type StateSalesTax = {
  name: string;
  abbr: string;
  rate: number;
  /** Whether cities, counties or districts add their own tax on top of the state rate. */
  local: "yes" | "no" | "resort";
  note?: string;
};

export const salesTaxLocations = (salesTaxRaw as { locations: SalesTaxLocation[] }).locations;
export const salesTaxBySlug: Record<string, SalesTaxLocation> =
  Object.fromEntries(salesTaxLocations.map(l => [l.slug, l]));
export const ohioSalesTax = ohioRaw as OhioSalesTax;
export const stateSalesTax = stateRaw as { effective: string; note: string; states: StateSalesTax[] };

/** Where a state's rate row should link: our deepest page for that state, if any. */
export function stateSalesTaxHref(abbr: string) {
  if (abbr === "OH") return "/ohio-sales-tax-calculator";
  const pages = salesTaxLocations.filter(l => l.stateAbbr === abbr);
  if (pages.length === 0) return undefined;
  if (pages.length === 1) return `/sales-tax/${pages[0].slug}`;
  return `/sales-tax#rates-${abbr.toLowerCase()}`;
}

export const REVERSE_SALES_TAX_PATH = "/sales-tax/reverse";

/** Percentages are stored as whole numbers (7.75 means 7.75%). */
export const pct = (rate: number) => `${rate.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}%`;

/** Tax on a pre-tax amount, rounded to the cent the way a register totals a single line. */
export function taxOn(amount: number, rate: number) {
  return Math.round(amount * rate) / 100;
}

/** Back out the pre-tax amount from a tax-inclusive total. */
export function preTaxFrom(total: number, rate: number) {
  return Math.round((total / (1 + rate / 100)) * 100) / 100;
}

/** State-level sales tax hub pages, where one exists. */
export const stateSalesTaxOverview: Record<string, { href: string; name: string; count: number }> = {
  CA: {
    href: "/california-sales-tax-rates",
    name: "California",
    count: salesTaxLocations.filter(l => l.stateAbbr === "CA").length,
  },
};

/** State paycheck calculator for each state we publish sales tax pages in. */
export const statePaycheckPage: Record<string, { href: string; name: string }> = {
  CA: { href: "/california-paycheck-calculator", name: "California" },
  TX: { href: "/texas-paycheck-calculator", name: "Texas" },
  OH: { href: "/ohio-paycheck-calculator", name: "Ohio" },
};

/**
 * City pages promoted from the homepage. These are the six pages currently at
 * GSC average positions 8.0–12.1: close enough to page one that a homepage link
 * plus a tighter on-page rate breakdown can move them into the top five. The
 * other California pages stay one click from /california-sales-tax-rates and
 * from their county page.
 */
export const HOMEPAGE_SALES_TAX_CITY_SLUGS = [
  "costa-mesa-ca",
  "torrance-ca",
  "ventura-county-ca",
  "austin-tx",
  "orange-county-ca",
  "los-angeles-ca",
] as const;

export const homepageSalesTaxCities = HOMEPAGE_SALES_TAX_CITY_SLUGS.map(slug => salesTaxBySlug[slug]);

/** Days a newly launched county or city page stays in the homepage sales tax block. */
export const HOMEPAGE_NEW_PAGE_DAYS = 5;

/**
 * New-page launch rule: a page goes on the homepage for five days, and the
 * launch checklist also adds it to two or three existing pages in the same
 * state (see seo-plans/internal-link-playbook.md). The window is computed from
 * launchedAt so the homepage does not accumulate every page ever published.
 */
export function newSalesTaxPages(now = new Date()) {
  return salesTaxLocations.filter(l => {
    if (!l.launchedAt) return false;
    const launched = Date.parse(`${l.launchedAt}T00:00:00Z`);
    if (Number.isNaN(launched)) return false;
    const age = now.getTime() - launched;
    return age >= 0 && age < HOMEPAGE_NEW_PAGE_DAYS * 24 * 60 * 60 * 1000;
  });
}

/** The published page for a city name in a state, if we have one (used to link rate tables). */
export function salesTaxPageFor(name: string, stateAbbr: string) {
  return salesTaxLocations.find(l => l.kind === "city" && l.stateAbbr === stateAbbr && l.name === name);
}

/** The county page a city belongs to, if we publish one. */
export function countyPageFor(p: SalesTaxLocation) {
  if (p.kind !== "city") return undefined;
  return salesTaxLocations.find(l => l.kind === "county" && l.stateAbbr === p.stateAbbr && l.county === p.county);
}

/** Stable anchor for the county grouping on /sales-tax. */
export function countyAnchor(county: string) {
  return `county-${county.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

/**
 * Where a city page sends readers for its county context. Counties with enough
 * published cities get their own rate table page; single-city counties are
 * grouped on the /sales-tax directory under a stable anchor, so every city has
 * a county-level parent without creating a thin duplicate page.
 */
export function countyHref(p: SalesTaxLocation) {
  if (p.kind !== "city") return "/sales-tax";
  const page = countyPageFor(p);
  return page ? `/sales-tax/${page.slug}` : `/sales-tax#${countyAnchor(p.county)}`;
}

export type CountyGroup = {
  key: string;
  county: string;
  stateAbbr: string;
  page?: SalesTaxLocation;
  cities: SalesTaxLocation[];
};

/** Every published location grouped under its county, for the directory. */
export function countyGroups(): CountyGroup[] {
  const groups = new Map<string, CountyGroup>();
  for (const l of salesTaxLocations) {
    const key = `${l.stateAbbr}-${l.county}`;
    let group = groups.get(key);
    if (!group) {
      group = { key, county: l.county, stateAbbr: l.stateAbbr, cities: [] };
      groups.set(key, group);
    }
    if (l.kind === "county") group.page = l;
    else group.cities.push(l);
  }
  return [...groups.values()].sort((a, b) => a.stateAbbr.localeCompare(b.stateAbbr) || a.county.localeCompare(b.county));
}

/**
 * Sibling pages ranked by geography: same county first, then same state, then the rest.
 * Within each group the order rotates from this page's position in the data, so every
 * page still receives sibling links instead of the first few in the list taking them all.
 * The county parent is left out because the page links it separately.
 */
export function relatedSalesTaxLocations(p: SalesTaxLocation, count = 5) {
  const parent = countyPageFor(p);
  const n = salesTaxLocations.length;
  const start = salesTaxLocations.findIndex(l => l.slug === p.slug);
  const rank = (l: SalesTaxLocation) =>
    l.stateAbbr === p.stateAbbr && l.county === p.county ? 0 : l.stateAbbr === p.stateAbbr ? 1 : 2;
  const nearest = salesTaxLocations
    .map((l, i) => ({ l, i: (i - start + n) % n }))
    .filter(({ l }) => l.slug !== p.slug && l.slug !== parent?.slug)
    .sort((a, b) => rank(a.l) - rank(b.l) || a.i - b.i)
    .slice(0, count - 1)
    .map(({ l }) => l);
  // One extra neighbour rotates across every published page, including pages in
  // other states. Without it, a lone out-of-state page can never collect sibling
  // links: the same-state group always fills all five slots.
  const rotating = salesTaxLocations[(start + count) % n];
  if (rotating && rotating.slug !== p.slug && rotating.slug !== parent?.slug
      && !nearest.some(l => l.slug === rotating.slug)) {
    nearest.push(rotating);
  }
  return nearest;
}

export const SALES_TAX_ORIGIN = "https://www.paycheckscalculator.org";
export const salesTaxUrl = (slug: string) => `${SALES_TAX_ORIGIN}/sales-tax/${slug}`;

export const ohioRateSummary = () => {
  const rates = ohioSalesTax.counties.map(c => c.rate);
  const counts = new Map<number, number>();
  rates.forEach(r => counts.set(r, (counts.get(r) ?? 0) + 1));
  const [mostCommon, mostCommonCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    min: Math.min(...rates),
    max: Math.max(...rates),
    mostCommon,
    mostCommonCount,
    countyCount: ohioSalesTax.counties.length,
  };
};
