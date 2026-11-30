import { ordinaryTax, statusByKey } from "./qualifiedDividends";

/**
 * Qualified tips deduction — One Big Beautiful Bill Act, tax years 2025–2028.
 *
 * Sources:
 *  - IRS, "Working Families Tax Cuts" guidance: cap of $25,000, phase-out
 *    starting at modified AGI of $150,000 ($300,000 joint), $100 per $1,000.
 *  - IRS final regulations (TD 10044, April 2026) and IR-2026-49: more than 70
 *    listed occupations in eight categories; tips must be voluntary, paid in
 *    cash or an electronic equivalent, and reported on a W-2, 1099 or Form 4137.
 *
 * The cap is $25,000 for both filing statuses, so the phase-out runs further
 * than the overtime deduction's: it reaches zero at $400,000 single and
 * $550,000 joint. Married filing separately cannot claim it.
 */

export type TipsStatus = "single" | "married";

export const TIPS_CAP = 25000;

export const TIPS_PHASEOUT_START: Record<TipsStatus, number> = {
  single: 150000,
  married: 300000,
};

/** The deduction drops by $100 for each $1,000 of modified AGI over the threshold. */
export const TIPS_PHASEOUT_PER_1000 = 100;

export const TIPS_YEARS = "2025 through 2028";

export type TipsDeductionResult = {
  cap: number;
  phaseout: number;
  cappedAfterPhaseout: number;
  deduction: number;
};

export function tipsDeductionFor(
  tips: number,
  magi: number,
  status: TipsStatus,
): TipsDeductionResult {
  const cap = TIPS_CAP;
  const over = Math.max(0, magi - TIPS_PHASEOUT_START[status]);
  const phaseout = Math.min(cap, Math.floor(over / 1000) * TIPS_PHASEOUT_PER_1000);
  const cappedAfterPhaseout = Math.max(0, cap - phaseout);
  return {
    cap,
    phaseout,
    cappedAfterPhaseout,
    deduction: Math.max(0, Math.min(Math.max(0, tips), cappedAfterPhaseout)),
  };
}

/** Modified AGI at which the tips deduction reaches zero. */
export function tipsPhaseoutEnd(status: TipsStatus): number {
  return TIPS_PHASEOUT_START[status] + (TIPS_CAP / TIPS_PHASEOUT_PER_1000) * 1000;
}

export type TipsEstimateInput = {
  /** Qualified tips received during the year. */
  tips: number;
  /** Wages, salary or other income that is not tips. */
  otherIncome: number;
  status: TipsStatus;
};

export type TipsEstimate = {
  magi: number;
  cap: number;
  phaseout: number;
  cappedAfterPhaseout: number;
  deduction: number;
  taxBefore: number;
  taxAfter: number;
  saved: number;
  /** Saved tax as a share of the tips entered. */
  savedShareOfTips: number;
  /** Employee-side Social Security and Medicare on the tips. */
  ficaOnTips: number;
};

export function estimateTips(input: TipsEstimateInput): TipsEstimate {
  const tips = Math.max(0, input.tips);
  const magi = tips + Math.max(0, input.otherIncome);
  const d = tipsDeductionFor(tips, magi, input.status);
  const fed = statusByKey[input.status];

  const taxableBefore = Math.max(0, magi - fed.standardDeduction);
  const taxableAfter = Math.max(0, taxableBefore - d.deduction);
  const taxBefore = ordinaryTax(taxableBefore, fed);
  const taxAfter = ordinaryTax(taxableAfter, fed);
  const saved = Math.max(0, taxBefore - taxAfter);

  return {
    magi,
    cap: d.cap,
    phaseout: d.phaseout,
    cappedAfterPhaseout: d.cappedAfterPhaseout,
    deduction: d.deduction,
    taxBefore,
    taxAfter,
    saved,
    savedShareOfTips: tips > 0 ? saved / tips : 0,
    ficaOnTips: tips * 0.0765,
  };
}
