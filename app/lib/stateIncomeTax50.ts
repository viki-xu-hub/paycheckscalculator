import statesData from "../data/states.json";
import {
  stateWithholding2026,
  type FilingStatus,
  type StateWithholdingOptions,
  type SupportedState,
} from "./payroll";

/**
 * One row per state (the 50 states, not DC or New York City) with the 2026
 * income-tax facts the table and the state picker need.
 */
export type StateIncomeTaxState = {
  abbr: SupportedState;
  name: string;
  slug: string;
  hasStateTax: boolean;
  taxRate: number;
  taxType: string;
  taxAgency: string;
};

export const STATE_INCOME_TAX_STATES: StateIncomeTaxState[] = (
  statesData as {
    abbr: string;
    name: string;
    slug: string;
    hasStateTax: boolean;
    taxRate: number;
    taxType: string;
    taxAgency: string;
  }[]
)
  .filter(state => state.abbr !== "DC" && state.abbr !== "NYC")
  .map(state => ({
    abbr: state.abbr as SupportedState,
    name: state.name,
    slug: state.slug,
    hasStateTax: state.hasStateTax,
    taxRate: state.taxRate,
    taxType: state.taxType,
    taxAgency: state.taxAgency,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const STATE_INCOME_TAX_EXAMPLE = 75000;

/**
 * Inputs that keep the payroll withholding engine on the plain, no-election
 * case. Arizona's A-4 lets an employee elect any half-point rate, so the
 * engine defaults to 2%; we pass the 2.5% flat tax to answer the tax question
 * rather than the withholding-election question. Connecticut's default is the
 * 6.99% no-form fallback, so we pass the single/joint CT-W4 code.
 */
function stateOptions(state: SupportedState, status: FilingStatus): StateWithholdingOptions {
  if (state === "AZ") return { electedRatePercent: 2.5 };
  if (state === "CT") return { withholdingCode: status === "married" ? "B" : "A" };
  if (state === "MA" || state === "MN" || state === "OR") {
    return { employeePremiumRatePercent: 0 };
  }
  if (state === "GA" || state === "IA" || state === "MO" || state === "MS") {
    return status === "married" ? { spouseWorks: false } : {};
  }
  return {};
}

/**
 * 2026 state income tax on annual wages, excluding state payroll premiums
 * (SDI, TDI, FLI, Paid Leave, WA Cares) and local income taxes. The payroll
 * engine's state formulas are the site's source-backed 2026 withholding
 * tables, so this is an annualised withholding estimate, not a filed return.
 */
export function stateIncomeTaxFor(
  state: SupportedState,
  income: number,
  status: FilingStatus,
): number {
  const safeIncome = Math.max(0, income);
  if (safeIncome === 0) return 0;
  const result = stateWithholding2026(state, safeIncome, status, 0, stateOptions(state, status));
  return Math.max(0, result.incomeTax);
}

/**
 * Rate on the next $1,000 of wages. A finite difference is the only way to
 * read the marginal rate out of a formula engine that has phase-outs and
 * credits; for a plain bracket system it lands exactly on the statutory rate.
 */
export function marginalStateIncomeTaxRate(
  state: SupportedState,
  income: number,
  status: FilingStatus,
): number {
  const safeIncome = Math.max(0, income);
  const step = 1000;
  const withStep = stateIncomeTaxFor(state, safeIncome + step, status);
  const atIncome = stateIncomeTaxFor(state, safeIncome, status);
  return Math.max(0, ((withStep - atIncome) / step) * 100);
}

export function effectiveStateIncomeTaxRate(
  state: SupportedState,
  income: number,
  status: FilingStatus,
): number {
  const safeIncome = Math.max(0, income);
  if (safeIncome === 0) return 0;
  return (stateIncomeTaxFor(state, safeIncome, status) / safeIncome) * 100;
}
