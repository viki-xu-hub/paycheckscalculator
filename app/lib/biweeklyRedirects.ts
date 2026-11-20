// /biweekly-pay pages retired on 2026-11-20 after sitting in GSC as "Discovered – currently not indexed".
// Each one 301s to the page it was a slice of: hourly amounts to /hourly, salary amounts to /salary.
// Imported by next.config.ts (redirects) and app/lib/biweeklyPay.ts (drops them from pages, links and sitemap),
// so keep this file free of imports.
export const RETIRED_BIWEEKLY_REDIRECTS: Record<string, string> = {
  "22-an-hour": "/hourly/22-paycheck-calculator",
  "23-an-hour": "/hourly/23-paycheck-calculator",
  "25-an-hour": "/hourly/25-paycheck-calculator",
  "35-an-hour": "/hourly/35-paycheck-calculator",
  "45000-a-year": "/salary/45000-after-tax-calculator",
  "60000-a-year": "/salary/60000-after-tax-calculator",
  "75000-a-year": "/salary/75000-after-tax-calculator",
  "75000-a-year/nyc": "/salary/75000-after-tax-calculator",
  "80000-a-year": "/salary/80000-after-tax-calculator",
  "100000-a-year": "/salary/100000-after-tax-calculator",
};
