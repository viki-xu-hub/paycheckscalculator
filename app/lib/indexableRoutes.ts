import { locations } from "./locations";
import { salesTaxLocations } from "./salesTax";
import { SITUATION_PATHS } from "./stateSituations";
import { NATIONAL_SITUATION_PATHS } from "./nationalSituations";
import { BLOG_POSTS } from "./blogPosts";
import { allProgrammaticUrls, stateUrls, salaryUrls, hourlyUrls, frequencyUrls } from "./seo/sitemap-routes";

export const SITE_ORIGIN = "https://www.paycheckscalculator.org";

const CORE_INDEXABLE_PATHS = [
  "",
  "/biweekly-paycheck-calculator",
  "/biweekly-pay",
  "/weekly-paycheck-calculator",
  "/semimonthly-paycheck-calculator",
  "/monthly-paycheck-calculator",
  "/hourly-paycheck-calculator",
  "/income-calculator",
  "/take-home-pay-calculator",
  "/take-home-pay-by-state",
  "/state-income-tax-calculator",
  "/net-pay-calculator",
  "/hourly-wage-calculator",
  "/salary",
  "/how-much-tax-is-taken-from-my-paycheck",
  "/methodology",
  "/texas-paycheck-calculator-with-bonus",
  "/texas-paycheck-calculator-with-dependents",
  "/texas-paycheck-calculator-with-child-support",
  "/state-paycheck-calculators",
  "/about",
  "/contact",
  "/paycheck-taxes",
  "/blog",
  "/sales-tax",
  "/sales-tax/reverse",
  "/sales-tax/rate-lookup",
  "/california-sales-tax-rates",
  "/ohio-sales-tax-calculator",
  "/w4v-form",
  "/tax-write-off",
  "/fit-tax-meaning",
  "/dependent-care-fsa",
  "/nanny-cost",
  "/hsa-calculator",
  "/can-i-claim-my-girlfriend-as-a-dependent",
  "/qualified-dividends-and-capital-gain-tax-worksheet",
  "/how-much-tax-on-capital-gains",
  "/tax-computation-worksheet",
  "/form-1040-line-16",
  "/estimated-tax-worksheet",
  "/estimated-tax-calculator",
  "/publication-505",
  "/capital-gains-tax-rate-2026",
  "/standard-deduction-2026",
  "/tax-table-2026",
  "/2027-standard-deduction",
  "/2027-tax-brackets",
  "/illinois-income-tax-calculator",
  "/pennsylvania-income-tax-calculator",
  "/georgia-income-tax-calculator",
  "/new-jersey-income-tax-calculator",
  "/utah-income-tax-calculator",
  "/connecticut-income-tax-calculator",
  "/florida-state-tax-calculator",
  "/tennessee-income-tax-calculator",
  // Tier-2 pay & tax tools and guides
  "/overtime-calculator",
  "/no-tax-on-overtime",
  "/no-tax-on-overtime-calculator",
  "/no-tax-on-overtime-by-state",
  "/no-tax-on-overtime-vs-tips",
  "/no-tax-on-tips",
  "/self-employment-tax-calculator",
  "/gross-up-calculator",
  "/ytd-calculator",
  "/severance-pay-tax-calculator",
  "/what-is-annual-income",
  "/tax-on-commission",
  "/post-tax-deductions",
  "/pay-stub-calculator",
  "/401k-paycheck-impact-calculator",
] as const;

// Legacy location slugs at root (e.g. /texas-paycheck-calculator)
const LEGACY_LOCATION_PATHS = locations.map(loc => `/${loc.slug}`);

// Sales tax city/county pages (/sales-tax/{slug})
const SALES_TAX_PATHS = salesTaxLocations.map(l => `/sales-tax/${l.slug}`);

export const INDEXABLE_PATHS = [
  ...CORE_INDEXABLE_PATHS,
  ...NATIONAL_SITUATION_PATHS,
  ...SITUATION_PATHS,
  ...BLOG_POSTS.filter(post => !post.noindex).map(post => `/blog/${post.slug}`),
  ...LEGACY_LOCATION_PATHS,
  ...SALES_TAX_PATHS,
];

export const INDEXABLE_URLS = INDEXABLE_PATHS.map(path => `${SITE_ORIGIN}${path}`);

// All programmatic SEO URLs (new /states/, /hourly/, /salary/ routes)
export const PROGRAMMATIC_URLS = allProgrammaticUrls();

// Individual category URL sets for granular sitemap priority control
export {
  stateUrls as PROGRAMMATIC_STATE_URLS,
  salaryUrls as PROGRAMMATIC_SALARY_URLS,
  hourlyUrls as PROGRAMMATIC_HOURLY_URLS,
  frequencyUrls as PROGRAMMATIC_FREQUENCY_URLS,
};
