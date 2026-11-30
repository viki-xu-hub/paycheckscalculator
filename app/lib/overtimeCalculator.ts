import { ordinaryTax, statusByKey } from "./qualifiedDividends";
import { otDeductionFor, type OtStatus } from "./overtimeDeduction";

/**
 * Full-year estimate behind /no-tax-on-overtime-calculator.
 *
 * The deduction is based on `qualified overtime compensation` — the premium the
 * FLSA requires, i.e. half the regular rate for hours over 40 in a workweek. An
 * employer that pays double time pays a larger premium, but only the FLSA half
 * is qualified, so the extra half is tracked separately rather than folded into
 * the deduction.
 */

export type OtInputMode = "salary" | "hourly";

export type OvertimeEstimateInput = {
  mode: OtInputMode;
  /** Annual pay before overtime, used when mode is "salary". */
  annualSalary: number;
  /** Regular hourly rate, used when mode is "hourly". */
  hourlyRate: number;
  /** Overtime hours in a typical week. */
  weeklyOtHours: number;
  /** 1.5 for time and a half, 2 for double time. */
  multiplier: number;
  /** Wages other than this job — a spouse's pay, a side job. Feeds modified AGI. */
  otherIncome: number;
  status: OtStatus;
};

export type OvertimeEstimate = {
  /** Regular rate the estimate is built on. */
  rate: number;
  annualOtHours: number;
  /** Straight-time pay for 2,080 hours, excluding overtime. */
  basePay: number;
  /** Everything paid for the overtime hours at the selected multiplier. */
  otPay: number;
  /** The half-rate premium the FLSA requires — the only part that can be deducted. */
  qualifiedPremium: number;
  /** Premium above the FLSA half, e.g. the second half of double time. Not qualified. */
  excessPremium: number;
  /** Estimated modified AGI: base pay + overtime pay + other income. */
  magi: number;
  cap: number;
  phaseout: number;
  cappedAfterPhaseout: number;
  deduction: number;
  taxBefore: number;
  taxAfter: number;
  saved: number;
  /** Employee-side Social Security and Medicare on the overtime pay. */
  ficaOnOt: number;
  /** Saved tax as a share of total overtime pay. */
  savedShareOfOt: number;
  /** Saved tax per overtime hour worked. */
  savedPerOtHour: number;
};

export const HOURS_PER_YEAR = 2080;
export const WEEKS_PER_YEAR = 52;
export const FICA_RATE = 0.0765;

export function estimateOvertime(input: OvertimeEstimateInput): OvertimeEstimate {
  const weeklyOtHours = Math.max(0, input.weeklyOtHours);
  const multiplier = Math.max(1, input.multiplier);
  const rate =
    input.mode === "hourly"
      ? Math.max(0, input.hourlyRate)
      : Math.max(0, input.annualSalary) / HOURS_PER_YEAR;

  const annualOtHours = weeklyOtHours * WEEKS_PER_YEAR;
  const basePay = rate * HOURS_PER_YEAR;
  const otPay = rate * multiplier * annualOtHours;

  const flsaPremiumPerHour = rate * 0.5;
  const paidPremiumPerHour = rate * Math.max(0, multiplier - 1);
  const qualifiedPremium = Math.min(paidPremiumPerHour, flsaPremiumPerHour) * annualOtHours;
  const excessPremium = Math.max(0, paidPremiumPerHour - flsaPremiumPerHour) * annualOtHours;

  const magi = basePay + otPay + Math.max(0, input.otherIncome);
  const d = otDeductionFor(qualifiedPremium, magi, input.status);
  const fed = statusByKey[input.status];

  const taxableBefore = Math.max(0, magi - fed.standardDeduction);
  const taxableAfter = Math.max(0, taxableBefore - d.deduction);
  const taxBefore = ordinaryTax(taxableBefore, fed);
  const taxAfter = ordinaryTax(taxableAfter, fed);

  const saved = Math.max(0, taxBefore - taxAfter);

  return {
    rate,
    annualOtHours,
    basePay,
    otPay,
    qualifiedPremium,
    excessPremium,
    magi,
    cap: d.cap,
    phaseout: d.phaseout,
    cappedAfterPhaseout: d.cappedAfterPhaseout,
    deduction: d.deduction,
    taxBefore,
    taxAfter,
    saved,
    ficaOnOt: otPay * FICA_RATE,
    savedShareOfOt: otPay > 0 ? saved / otPay : 0,
    savedPerOtHour: annualOtHours > 0 ? saved / annualOtHours : 0,
  };
}

/** True when the state levies no income tax on wages, so the federal figure is the whole story. */
export const NO_WAGE_TAX_STATES = new Set(["AK", "FL", "NV", "NH", "SD", "TN", "TX", "WA", "WY"]);
