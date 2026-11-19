import prior from "../data/capital-gains-2025.json";
import { capitalGains, statusByKey, type CapitalGainsStatus } from "./qualifiedDividends";

export type TaxYearData = typeof capitalGains & { statusByKey: Record<string, CapitalGainsStatus> };

const priorYear = prior as unknown as typeof capitalGains;

/** The prior tax year (2025): the return most people file between January and April of the current year. */
export const capitalGains2025: TaxYearData = {
  ...priorYear,
  statusByKey: Object.fromEntries(priorYear.filingStatuses.map(s => [s.key, s])),
};

/** The current tax year, from the main capital-gains.json. */
export const capitalGainsCurrent: TaxYearData = { ...capitalGains, statusByKey };

/** Newest first, for year pickers. */
export const TAX_YEARS: TaxYearData[] = [capitalGainsCurrent, capitalGains2025];
