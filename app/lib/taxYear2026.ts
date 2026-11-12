import { capitalGains, ordinaryTax, runWorksheet, type CapitalGainsStatus, type FilingStatusKey } from "./qualifiedDividends";

export const REV_PROC = { label: "IRS Revenue Procedure 2025-32", url: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf" };
export const SENIOR_FACT_SHEET = {
  label: "IRS Fact Sheet FS-2025-03",
  url: "https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors",
};

/** Rev. Proc. 2025-32 §3.14(3): per box checked; the higher figure is for unmarried filers who are not surviving spouses. */
export const AGED_OR_BLIND = { married: 1650, unmarried: 2050 };

/** Rev. Proc. 2025-32 §3.14(2): greater of $1,350 or earned income plus $450, capped at the regular amount. */
export const DEPENDENT_STANDARD_DEDUCTION = { minimum: 1350, earnedIncomeAdd: 450 };

/** FS-2025-03: $6,000 per person 65+, 2025 through 2028, phasing out above these MAGI levels. */
export const SENIOR_DEDUCTION = { amount: 6000, phaseOutSingle: 75000, phaseOutJoint: 150000, firstYear: 2025, lastYear: 2028 };

/** Rev. Proc. 2025-32 §3.03: estates and trusts. */
export const TRUST_CAPITAL_GAINS = { zeroRateMax: 3300, fifteenRateMax: 16250 };

/** 2025 standard deduction as set by P.L. 119-21, for the year-over-year comparison. */
export const STANDARD_DEDUCTION_2025: Record<FilingStatusKey, number> = {
  single: 15750,
  married: 31500,
  separate: 15750,
  head: 23625,
};

export const isMarried = (key: FilingStatusKey) => key === "married" || key === "separate";

export type StandardDeductionInput = {
  status: CapitalGainsStatus;
  boxes: number;
  dependent: boolean;
  earnedIncome: number;
};

export function standardDeduction({ status, boxes, dependent, earnedIncome }: StandardDeductionInput) {
  const perBox = isMarried(status.key) ? AGED_OR_BLIND.married : AGED_OR_BLIND.unmarried;
  const base = dependent
    ? Math.min(
        status.standardDeduction,
        Math.max(DEPENDENT_STANDARD_DEDUCTION.minimum, Math.max(0, earnedIncome) + DEPENDENT_STANDARD_DEDUCTION.earnedIncomeAdd),
      )
    : status.standardDeduction;
  const additional = boxes * perBox;
  return { base, perBox, additional, total: base + additional };
}

export type CapitalGainsResult = {
  totalTaxable: number;
  taxWithout: number;
  taxWith: number;
  gainTax: number;
  longTermTax: number;
  shortTermTax: number;
  atZero: number;
  atFifteen: number;
  atTwenty: number;
  effectiveOnGains: number;
  niitMayApply: boolean;
};

/**
 * Federal tax caused by the gains: total tax with them minus tax on ordinary income alone.
 * Short-term gain is ordinary income; long-term gain runs through the 0/15/20% worksheet.
 */
export function capitalGainsTax(
  ordinaryIncome: number,
  shortTermGain: number,
  longTermGain: number,
  status: CapitalGainsStatus,
): CapitalGainsResult {
  const ord = Math.max(0, ordinaryIncome);
  const st = Math.max(0, shortTermGain);
  const lt = Math.max(0, longTermGain);
  const totalTaxable = ord + st + lt;
  const taxWithout = ordinaryTax(ord, status);
  const w = runWorksheet(totalTaxable, 0, lt, status);
  const taxWith = w.l25;
  const shortTermTax = ordinaryTax(ord + st, status) - taxWithout;
  const gainTax = taxWith - taxWithout;
  return {
    totalTaxable,
    taxWithout,
    taxWith,
    gainTax,
    longTermTax: gainTax - shortTermTax,
    shortTermTax,
    atZero: w.l9,
    atFifteen: w.l17,
    atTwenty: w.l20,
    effectiveOnGains: st + lt > 0 ? (gainTax / (st + lt)) * 100 : 0,
    niitMayApply: totalTaxable > status.niitThreshold && st + lt > 0,
  };
}

export const YEAR = capitalGains.year;
