import raw from "../data/capital-gains.json";

export type FilingStatusKey = "single" | "married" | "head" | "separate";

export type CapitalGainsStatus = {
  key: FilingStatusKey;
  label: string;
  standardDeduction: number;
  zeroRateMax: number;
  fifteenRateMax: number;
  /** [lowerBound, marginalRate, taxAtLowerBound] */
  brackets: [number, number, number][];
  niitThreshold: number;
};

export const capitalGains = raw as unknown as {
  year: number;
  source: { label: string; url: string; sections: string };
  worksheetSource: { label: string; url: string };
  filingStatuses: CapitalGainsStatus[];
  niitRate: number;
};

export const statusByKey: Record<string, CapitalGainsStatus> =
  Object.fromEntries(capitalGains.filingStatuses.map(s => [s.key, s]));

/** Tax on an amount using the ordinary § 1 rate schedule — the worksheet's "Tax Table" steps. */
export function ordinaryTax(amount: number, status: CapitalGainsStatus): number {
  const income = Math.max(0, amount);
  let chosen = status.brackets[0];
  for (const b of status.brackets) if (income > b[0]) chosen = b;
  const [lower, rate, base] = chosen;
  return base + (income - lower) * rate;
}

export type WorksheetLines = {
  l1: number; l2: number; l3: number; l4: number; l5: number;
  l6: number; l7: number; l8: number; l9: number; l10: number;
  l11: number; l12: number; l13: number; l14: number; l15: number;
  l16: number; l17: number; l18: number; l19: number; l20: number;
  l21: number; l22: number; l23: number; l24: number; l25: number;
};

/**
 * The Qualified Dividends and Capital Gain Tax Worksheet from the Form 1040
 * instructions, line for line. Line 25 is the tax — the smaller of the
 * preferential-rate computation (line 23) and the all-ordinary tax (line 24),
 * which is what stops the worksheet ever costing more than the plain rate schedule.
 */
export function runWorksheet(
  taxableIncome: number,
  qualifiedDividends: number,
  netCapitalGain: number,
  status: CapitalGainsStatus,
): WorksheetLines {
  const l1 = Math.max(0, taxableIncome);
  const l2 = Math.max(0, qualifiedDividends);
  const l3 = Math.max(0, netCapitalGain);
  const l4 = l2 + l3;
  const l5 = Math.max(0, l1 - l4);
  const l6 = status.zeroRateMax;
  const l7 = Math.min(l1, l6);
  const l8 = Math.min(l5, l7);
  const l9 = l7 - l8;                       // taxed at 0%
  const l10 = Math.min(l1, l4);
  const l11 = l9;
  const l12 = l10 - l11;
  const l13 = status.fifteenRateMax;
  const l14 = Math.min(l1, l13);
  const l15 = l5 + l9;
  const l16 = Math.max(0, l14 - l15);
  const l17 = Math.min(l12, l16);           // taxed at 15%
  const l18 = l17 * 0.15;
  const l19 = l9 + l17;
  const l20 = l10 - l19;                    // taxed at 20%
  const l21 = l20 * 0.20;
  const l22 = ordinaryTax(l5, status);
  const l23 = l18 + l21 + l22;
  const l24 = ordinaryTax(l1, status);
  const l25 = Math.min(l23, l24);
  return { l1, l2, l3, l4, l5, l6, l7, l8, l9, l10, l11, l12, l13, l14, l15, l16, l17, l18, l19, l20, l21, l22, l23, l24, l25 };
}

/**
 * Net investment income tax: 3.8% of the lesser of net investment income or
 * the excess of modified AGI over the threshold. Thresholds are statutory and
 * are not indexed for inflation.
 */
export function niit(netInvestmentIncome: number, modifiedAgi: number, status: CapitalGainsStatus): number {
  const excess = Math.max(0, modifiedAgi - status.niitThreshold);
  return Math.min(Math.max(0, netInvestmentIncome), excess) * (capitalGains.niitRate / 100);
}

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const money2 = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export type TaxComputationRow = {
  /** Lower bound of the row; the first row starts at $100,000. */
  from: number;
  /** Upper bound, or null for the top bracket. */
  to: number | null;
  rate: number;
  /** Section (d): rate × bracket floor − tax at the floor. */
  subtraction: number;
};

/**
 * The Tax Computation Worksheet rows for one filing status: the rate schedule
 * restated as "taxable income × rate − subtraction amount", from $100,000 up.
 */
export function taxComputationRows(status: CapitalGainsStatus): TaxComputationRow[] {
  const b = status.brackets;
  return b
    .map(([lower, rate, base], i) => ({
      from: Math.max(lower, 100000),
      to: i + 1 < b.length ? b[i + 1][0] : null,
      rate,
      subtraction: Math.round((lower * rate - base) * 100) / 100,
    }))
    .filter(r => r.to === null || r.to > 100000);
}

export type TaxTableRow = { from: number; to: number; tax: number };

/**
 * The Form 1040 Tax Table row for an amount under $100,000: rows are $10 wide
 * from $5 to $25, $25 wide up to $3,000 and $50 wide up to $100,000, and each
 * row's tax is the rate schedule applied to the row's midpoint, rounded to the
 * dollar. Returns null at $100,000 or more, where the Tax Computation Worksheet applies.
 */
export function taxTableRow(amount: number, status: CapitalGainsStatus): TaxTableRow | null {
  const income = Math.max(0, amount);
  if (income >= 100000) return null;
  let from: number;
  let width: number;
  if (income < 5) { from = 0; width = 5; }
  else if (income < 25) { from = 5 + Math.floor((income - 5) / 10) * 10; width = 10; }
  else if (income < 3000) { from = Math.floor(income / 25) * 25; width = 25; }
  else { from = Math.floor(income / 50) * 50; width = 50; }
  const to = from + width;
  const tax = from === 0 ? 0 : Math.round(ordinaryTax((from + to) / 2, status));
  return { from, to, tax };
}

/** Sections A–D of the Tax Computation Worksheet, by filing status. */
export const WORKSHEET_SECTION: Record<FilingStatusKey, string> = {
  single: "A",
  married: "B",
  separate: "C",
  head: "D",
};

export type GainTaxResult = {
  /** Taxable income with the gain included (ordinary income + gain − standard deduction). */
  taxableIncome: number;
  /** Federal income tax with the gain included. */
  totalTax: number;
  /** Federal income tax on the same return without the gain. */
  taxWithoutGain: number;
  /** Extra federal income tax caused by the gain: totalTax − taxWithoutGain. */
  taxOnGain: number;
  /** For a long-term gain: how much of it lands in each preferential band. Zeros for short-term. */
  atZero: number;
  atFifteen: number;
  atTwenty: number;
  /** 3.8% net investment income tax, treating ordinary income + gain as modified AGI. */
  niit: number;
};

/**
 * Tax on one capital gain as the difference between the return with the gain and
 * the return without it, taking the standard deduction. A long-term gain runs
 * through the Qualified Dividends and Capital Gain Tax Worksheet; a short-term
 * gain is ordinary income. Modified AGI for the NIIT is approximated as
 * ordinary income + gain, which holds for wage earners with no other adjustments.
 */
export function taxOnCapitalGain(
  ordinaryIncome: number,
  gain: number,
  longTerm: boolean,
  status: CapitalGainsStatus,
): GainTaxResult {
  const income = Math.max(0, ordinaryIncome);
  const g = Math.max(0, gain);
  const taxableIncome = Math.max(0, income + g - status.standardDeduction);
  const taxWithoutGain = ordinaryTax(Math.max(0, income - status.standardDeduction), status);
  let totalTax: number;
  let atZero = 0, atFifteen = 0, atTwenty = 0;
  if (longTerm) {
    const w = runWorksheet(taxableIncome, 0, g, status);
    totalTax = w.l25;
    atZero = w.l9; atFifteen = w.l17; atTwenty = w.l20;
  } else {
    totalTax = ordinaryTax(taxableIncome, status);
  }
  return {
    taxableIncome,
    totalTax,
    taxWithoutGain,
    taxOnGain: Math.max(0, totalTax - taxWithoutGain),
    atZero, atFifteen, atTwenty,
    niit: niit(g, income + g, status),
  };
}
