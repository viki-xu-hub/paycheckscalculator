import { capitalGains, ordinaryTax, statusByKey, type FilingStatusKey } from "./qualifiedDividends";

/**
 * Form 1040-ES Estimated Tax Worksheet, condensed for a calculator.
 * Ordinary income only: wages, self-employment profit and other ordinary income
 * (interest, short-term gains, rental profit). Rates and standard deductions come
 * from the same Rev. Proc. 2025-32 data file the worksheet pages use.
 */

export const EST_YEAR = capitalGains.year;
export const SS_WAGE_BASE = 184500;
const SE_BASIS = 0.9235;
const ADDITIONAL_MEDICARE_THRESHOLD: Record<FilingStatusKey, number> = {
  single: 200000,
  head: 200000,
  married: 250000,
  separate: 125000,
};
/** Prior-year AGI above which the prior-year safe harbor is 110% instead of 100%. */
export const HIGH_INCOME_AGI: Record<FilingStatusKey, number> = {
  single: 150000,
  head: 150000,
  married: 150000,
  separate: 75000,
};

export const DUE_DATES = [
  { quarter: "1st", date: `April 15, ${EST_YEAR}`, covers: "January 1 – March 31" },
  { quarter: "2nd", date: `June 15, ${EST_YEAR}`, covers: "April 1 – May 31" },
  { quarter: "3rd", date: `September 15, ${EST_YEAR}`, covers: "June 1 – August 31" },
  { quarter: "4th", date: `January 15, ${EST_YEAR + 1}`, covers: "September 1 – December 31" },
];

export type EstimatedTaxInput = {
  status: FilingStatusKey;
  /** Net profit from Schedule C / partnership self-employment income. */
  selfEmployment: number;
  /** W-2 wages (box 1, after pre-tax deductions). */
  wages: number;
  /** Interest, short-term gains, rental profit, retirement distributions and other ordinary income. */
  otherIncome: number;
  /** Federal income tax withheld from wages for the whole year. */
  withholding: number;
  /** Nonrefundable credits such as the child tax credit. */
  credits: number;
  /** Total tax on last year's return (Form 1040 line 24). Leave null when unknown. */
  priorYearTax: number | null;
  /** Last year's AGI was over $150,000 ($75,000 married filing separately). */
  priorYearHighIncome: boolean;
  /** Take the 20% qualified business income deduction on the self-employment profit. */
  qbi: boolean;
  /** Estimated payments already sent for this tax year. */
  paidSoFar: number;
};

export type EstimatedTaxResult = {
  seTax: number;
  seSocialSecurity: number;
  seMedicare: number;
  additionalMedicare: number;
  halfSeDeduction: number;
  agi: number;
  standardDeduction: number;
  qbiDeduction: number;
  taxableIncome: number;
  incomeTax: number;
  creditsUsed: number;
  totalTax: number;
  /** 90% of this year's tax (worksheet line 12a). */
  currentYearTarget: number;
  /** 100% or 110% of last year's tax (line 12b), or null if not entered. */
  priorYearTarget: number | null;
  /** Smaller of the two (line 12c). */
  requiredAnnualPayment: number;
  /** Line 12c − withholding (line 14a). */
  dueAfterWithholding: number;
  /** Line 11c − withholding (line 14b). */
  balanceAfterWithholding: number;
  /** False when line 14a ≤ 0 or line 14b < $1,000. */
  paymentsRequired: boolean;
  quarterlyPayment: number;
  remainingAfterPaid: number;
  effectiveRate: number;
};

const pos = (n: number) => Math.max(0, Number.isFinite(n) ? n : 0);

export function estimatedTax(input: EstimatedTaxInput): EstimatedTaxResult {
  const status = statusByKey[input.status];
  const se = pos(input.selfEmployment);
  const wages = pos(input.wages);
  const other = pos(input.otherIncome);

  // Schedule SE. W-2 wages use up the Social Security wage base first.
  const basis = se * SE_BASIS;
  const seEarnings = basis >= 400 ? basis : 0;
  const ssRoom = Math.max(0, SS_WAGE_BASE - wages);
  const seSocialSecurity = Math.min(seEarnings, ssRoom) * 0.124;
  const seMedicare = seEarnings * 0.029;
  const amThreshold = ADDITIONAL_MEDICARE_THRESHOLD[input.status];
  // Form 8959: wages count first; any amount over the threshold is 0.9%. Employers
  // already withhold 0.9% on wages over $200,000, so only the excess beyond that is extra.
  const additionalMedicare =
    Math.max(0, wages + seEarnings - amThreshold) * 0.009 - Math.max(0, wages - 200000) * 0.009;
  const seTax = seSocialSecurity + seMedicare;
  const halfSeDeduction = seTax / 2;

  const agi = Math.max(0, se + wages + other - halfSeDeduction);
  const standardDeduction = status.standardDeduction;
  const beforeQbi = Math.max(0, agi - standardDeduction);
  // Simplified § 199A: 20% of QBI (profit less the SE-tax deduction), capped at 20%
  // of taxable income before QBI. Wage/property limits above the threshold are ignored.
  const qbiDeduction = input.qbi ? Math.min(Math.max(0, se - halfSeDeduction) * 0.2, beforeQbi * 0.2) : 0;
  const taxableIncome = Math.max(0, beforeQbi - qbiDeduction);
  const incomeTax = ordinaryTax(taxableIncome, status);
  const creditsUsed = Math.min(incomeTax, pos(input.credits));

  const totalTax = incomeTax - creditsUsed + seTax + Math.max(0, additionalMedicare);
  const currentYearTarget = totalTax * 0.9;
  const priorYearTarget =
    input.priorYearTax == null ? null : pos(input.priorYearTax) * (input.priorYearHighIncome ? 1.1 : 1);
  const requiredAnnualPayment =
    priorYearTarget == null ? currentYearTarget : Math.min(currentYearTarget, priorYearTarget);

  const withholding = pos(input.withholding);
  const dueAfterWithholding = requiredAnnualPayment - withholding;
  const balanceAfterWithholding = totalTax - withholding;
  const paymentsRequired = dueAfterWithholding > 0 && balanceAfterWithholding >= 1000;
  const annualDue = paymentsRequired ? dueAfterWithholding : 0;
  const quarterlyPayment = annualDue / 4;
  const remainingAfterPaid = Math.max(0, annualDue - pos(input.paidSoFar));
  const gross = se + wages + other;

  return {
    seTax,
    seSocialSecurity,
    seMedicare,
    additionalMedicare: Math.max(0, additionalMedicare),
    halfSeDeduction,
    agi,
    standardDeduction,
    qbiDeduction,
    taxableIncome,
    incomeTax,
    creditsUsed,
    totalTax,
    currentYearTarget,
    priorYearTarget,
    requiredAnnualPayment,
    dueAfterWithholding,
    balanceAfterWithholding,
    paymentsRequired,
    quarterlyPayment,
    remainingAfterPaid,
    effectiveRate: gross > 0 ? (totalTax / gross) * 100 : 0,
  };
}
