// Figures behind /biweekly-paycheck-calculator and its by-state image
// (scripts/generate-biweekly-calculator-chart.ts). Everything is computed by the payroll
// engine, so a tax-table update flows through; tests/biweekly-calculator.test.ts checks
// that the sentences built from these numbers still read true.

import { calculatePaycheck, federalWithholdingSchedule2026, type FilingStatus, type PayFrequency, type SupportedState } from "./payroll";
import { locations } from "./locations";
import { FULL_TIME_MEDIAN_ANNUAL } from "./biweeklyPay";

export const CALC_UPDATED = "2026-11-11";
export const CALC_UPDATED_LABEL = "November 11, 2026";

/** The calculator on the page opens on this salary with no deductions, so it matches the tables. */
export const CALC_DEFAULT_SALARY = 75000;
/** BLS median for full-time workers ($1,232 a week × 52); the by-state table runs this salary. */
export const MEDIAN_ANNUAL = FULL_TIME_MEDIAN_ANNUAL;

export const EXAMPLE_SALARIES = [40000, 50000, 60000, 75000, 100000, 150000];
export const SCHEDULE_SALARIES = [50000, 75000, 100000];
export const CHILD_CREDIT_2026 = 2200;

export const CALC_STATE_IMAGE = "/images/biweekly-pay/biweekly-paycheck-calculator-by-state-2026.svg";
export const CALC_STATE_IMAGE_SIZE = { width: 960, height: 520 };

type Options = { status?: FilingStatus; frequency?: PayFrequency; retirementPercent?: number };

export function perCheck(annual: number, state: string, { status = "single", frequency = "biweekly", retirementPercent }: Options = {}) {
  const r = calculatePaycheck({ grossAnnual: annual, frequency, status, state: state as SupportedState, retirementPercent });
  const n = r.periods;
  return {
    gross: annual / n,
    federal: r.federal / n,
    socialSecurity: r.socialSecurity / n,
    medicare: r.medicare / n,
    stateIncome: r.stateIncomeTax / n,
    premiums: r.statePayrollPremiums / n,
    state: (r.stateIncomeTax + r.statePayrollPremiums) / n,
    net: r.netAnnual / n,
  };
}

export const exampleRows = () => EXAMPLE_SALARIES.map(annual => ({ annual, ...perCheck(annual, "TX") }));

export const scheduleRows = () =>
  SCHEDULE_SALARIES.map(annual => {
    const biweekly = perCheck(annual, "TX").net;
    return {
      annual,
      biweekly,
      semimonthly: perCheck(annual, "TX", { frequency: "semimonthly" }).net,
      monthly: perCheck(annual, "TX", { frequency: "monthly" }).net,
      twoChecks: biweekly * 2,
      threeChecks: biweekly * 3,
    };
  });

/** Every location at the median full-time salary, best take-home first. Ties share a rank. */
export function medianStateRows() {
  const rows = locations
    .map(loc => {
      const c = perCheck(MEDIAN_ANNUAL, loc.short);
      return { name: loc.name, short: loc.short, slug: loc.slug, net: c.net, state: c.state, stateIncome: c.stateIncome, premiums: c.premiums };
    })
    .sort((a, b) => b.net - a.net);
  return rows.map(row => ({ ...row, rank: 1 + rows.filter(other => other.net - row.net >= 0.005).length }));
}

export function medianStateSummary() {
  const rows = medianStateRows();
  const top = rows[0];
  const noTax = rows.filter(r => r.state < 0.005);
  const premiumOnly = rows.filter(r => r.stateIncome < 0.005 && r.premiums >= 0.005);
  const lightestIncomeTax = rows.find(r => r.stateIncome >= 0.005);
  const lowest = rows[rows.length - 1];
  const typical = rows[Math.floor(rows.length / 2)];
  return {
    rows,
    gross: MEDIAN_ANNUAL / 26,
    topNet: top.net,
    noTax,
    premiumOnly,
    lightestIncomeTax,
    lowest,
    typical,
    gap: top.net - lowest.net,
    gapYear: (top.net - lowest.net) * 26,
  };
}

/** Hand calculation of the $75,000 Texas check, IRS Publication 15-T annualized percentage method. */
export function handCalculation(annual = CALC_DEFAULT_SALARY) {
  const { adjustment, rows } = federalWithholdingSchedule2026("single");
  const adjusted = annual - adjustment;
  const row = rows.find(r => adjusted < r.to) ?? rows[rows.length - 1];
  const tentative = row.base + (adjusted - row.from) * row.rate;
  return { annual, adjustment, adjusted, row, tentative, check: perCheck(annual, "TX") };
}

/** What a 5% 401(k) does to the default check, in Texas and California. */
export function retirementEffect(annual = CALC_DEFAULT_SALARY, pct = 5) {
  const contribution = (annual * pct) / 100 / 26;
  const drop = (state: string) => perCheck(annual, state).net - perCheck(annual, state, { retirementPercent: pct }).net;
  return { pct, contribution, dropTX: drop("TX"), dropCA: drop("CA") };
}

/** Rank wording for one location, used on the /biweekly/[state] pages. */
export function medianRankFor(short: string) {
  const s = medianStateSummary();
  const row = s.rows.find(r => r.short === short);
  if (!row) throw new Error(`Unknown location ${short}`);
  const tied = s.rows.filter(r => r.rank === row.rank).length;
  return { ...row, tied, total: s.rows.length, median: MEDIAN_ANNUAL };
}
