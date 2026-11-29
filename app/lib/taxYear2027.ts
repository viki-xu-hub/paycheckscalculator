import type { FilingStatusKey } from "./qualifiedDividends";

/** Tax year 2027 federal figures. */
export const YEAR_2027 = 2027;

export const REV_PROC_2027 = {
  label: "IRS Revenue Procedure 2026-35",
  url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf",
};
export const IR_2027 = {
  label: "IR-2026-133, Nov. 5, 2026",
  url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts",
};
export const IR_2027_RETIREMENT = {
  label: "IR-2026-136, Nov. 12, 2026",
  url: "https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500",
};
export const NOTICE_2026_66 = {
  label: "IRS Notice 2026-66",
  url: "https://www.irs.gov/pub/irs-drop/n-26-66.pdf",
};

/** Rev. Proc. 2026-35 §3.15(3): per condition (age 65+ or blind). Higher figure for unmarried filers who are not surviving spouses. */
export const AGED_OR_BLIND_2027 = { married: 1700, unmarried: 2100 };

/** Rev. Proc. 2026-35 §3.15(2): greater of $1,400 or earned income plus $500, capped at the regular amount. */
export const DEPENDENT_STANDARD_DEDUCTION_2027 = { minimum: 1400, earnedIncomeAdd: 500 };

/** $6,000 per person 65+, statutory for 2025 through 2028; not indexed. */
export const SENIOR_DEDUCTION_2027 = {
  amount: 6000,
  phaseOutSingle: 75000,
  phaseOutJoint: 150000,
  firstYear: 2025,
  lastYear: 2028,
};

export const STANDARD_DEDUCTION_2027: Record<FilingStatusKey, number> = {
  single: 16600,
  married: 33200,
  separate: 16600,
  head: 24925,
};

export const STANDARD_DEDUCTION_2026: Record<FilingStatusKey, number> = {
  single: 16100,
  married: 32200,
  separate: 16100,
  head: 24150,
};

export const STATUS_LABEL_2027: Record<FilingStatusKey, string> = {
  single: "Single",
  married: "Married filing jointly",
  separate: "Married filing separately",
  head: "Head of household",
};

/**
 * Rate schedule lower bounds for 2027. Married filing separately uses exactly
 * half of each joint threshold, which is how Rev. Proc. 2026-35 §3.01 sets it.
 */
const LOWER_BOUNDS: Record<FilingStatusKey, [number, number][]> = {
  single: [[0, 0.1], [12800, 0.12], [52025, 0.22], [109125, 0.24], [208325, 0.32], [264550, 0.35], [661375, 0.37]],
  married: [[0, 0.1], [25600, 0.12], [104050, 0.22], [218250, 0.24], [416650, 0.32], [529100, 0.35], [793650, 0.37]],
  head: [[0, 0.1], [18250, 0.12], [69650, 0.22], [109100, 0.24], [208300, 0.32], [264550, 0.35], [661350, 0.37]],
  separate: [[0, 0.1], [12800, 0.12], [52025, 0.22], [109125, 0.24], [208325, 0.32], [264550, 0.35], [396825, 0.37]],
};

/** [lowerBound, marginalRate, taxAtLowerBound] — the same shape the 2026 schedules use. */
function schedule(key: FilingStatusKey): [number, number, number][] {
  const rows = LOWER_BOUNDS[key];
  const out: [number, number, number][] = [];
  let base = 0;
  rows.forEach(([lower, rate], i) => {
    if (i > 0) {
      const [prevLower, prevRate] = rows[i - 1];
      base += (lower - prevLower) * prevRate;
    }
    out.push([lower, rate, base]);
  });
  return out;
}

export const BRACKETS_2027: Record<FilingStatusKey, [number, number, number][]> = {
  single: schedule("single"),
  married: schedule("married"),
  separate: schedule("separate"),
  head: schedule("head"),
};

/** Federal income tax on taxable income under the 2027 § 1 rate schedule. */
export function ordinaryTax2027(amount: number, key: FilingStatusKey): number {
  const income = Math.max(0, amount);
  const brackets = BRACKETS_2027[key];
  let chosen = brackets[0];
  for (const b of brackets) if (income > b[0]) chosen = b;
  const [lower, rate, base] = chosen;
  return base + (income - lower) * rate;
}

/** The rate that applies to the last dollar of taxable income. */
export function marginalRate2027(amount: number, key: FilingStatusKey): number {
  const income = Math.max(0, amount);
  const brackets = BRACKETS_2027[key];
  let rate = brackets[0][1];
  for (const b of brackets) if (income > b[0]) rate = b[1];
  return rate;
}

export type StandardDeduction2027Input = {
  key: FilingStatusKey;
  /** Number of boxes checked: age 65+ and blind, for you and for a spouse on a joint return. */
  boxes: number;
  dependent: boolean;
  earnedIncome: number;
};

export function standardDeduction2027({ key, boxes, dependent, earnedIncome }: StandardDeduction2027Input) {
  const marriedStatus = key === "married" || key === "separate";
  const perBox = marriedStatus ? AGED_OR_BLIND_2027.married : AGED_OR_BLIND_2027.unmarried;
  const regular = STANDARD_DEDUCTION_2027[key];
  const base = dependent
    ? Math.min(
        regular,
        Math.max(
          DEPENDENT_STANDARD_DEDUCTION_2027.minimum,
          Math.max(0, earnedIncome) + DEPENDENT_STANDARD_DEDUCTION_2027.earnedIncomeAdd,
        ),
      )
    : regular;
  const additional = boxes * perBox;
  return { base, perBox, additional, total: base + additional };
}

/**
 * 2027 retirement-plan limits from IR-2026-136 / Notice 2026-66, with the 2026
 * figures alongside for the comparison table.
 */
export const RETIREMENT_2027 = {
  deferral402g: 25500,
  catchUp50: 8500,
  catchUp60to63: 11750,
  total415c: 75000,
  compensationLimit: 375000,
  hceThreshold: 170000,
  ira: 7500,
  iraCatchUp: 1100,
} as const;

export const RETIREMENT_2026 = {
  deferral402g: 24500,
  catchUp50: 8000,
  catchUp60to63: 11250,
  total415c: 72000,
  compensationLimit: 360000,
  hceThreshold: 160000,
  ira: 7500,
  iraCatchUp: 1100,
} as const;

/** Pay periods in a year, for turning an annual figure into a per-paycheck one. */
export const PAY_PERIODS = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 } as const;
