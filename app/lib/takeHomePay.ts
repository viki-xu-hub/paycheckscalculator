import { calculatePaycheck, type FilingStatus, type SupportedState } from "./payroll";

export const usd0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
export const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const TAKE_HOME_EXAMPLE_SALARY = 80000;

export type TakeHomeFigures = {
  gross: number;
  federal: number;
  socialSecurity: number;
  medicare: number;
  fica: number;
  stateIncomeTax: number;
  statePayrollPremiums: number;
  netAnnual: number;
  monthlyNet: number;
  biweeklyNet: number;
  weeklyNet: number;
  effectiveTaxRate: number;
  totalStateCost: number;
};

/** Same engine as the calculator, annualised so the annual and per-period rows reconcile. */
export function takeHomeFigures(
  state: SupportedState,
  gross = TAKE_HOME_EXAMPLE_SALARY,
  status: FilingStatus = "single",
): TakeHomeFigures {
  const annual = calculatePaycheck({ grossAnnual: gross, frequency: "biweekly", status, state });
  const monthly = calculatePaycheck({ grossAnnual: gross, frequency: "monthly", status, state });
  const weekly = calculatePaycheck({ grossAnnual: gross, frequency: "weekly", status, state });
  const fica = annual.socialSecurity + annual.medicare;
  const totalStateCost = annual.stateIncomeTax + annual.statePayrollPremiums;
  return {
    gross,
    federal: annual.federal,
    socialSecurity: annual.socialSecurity,
    medicare: annual.medicare,
    fica,
    stateIncomeTax: annual.stateIncomeTax,
    statePayrollPremiums: annual.statePayrollPremiums,
    netAnnual: annual.netAnnual,
    monthlyNet: monthly.netAnnual / 12,
    biweeklyNet: annual.netAnnual / 26,
    weeklyNet: weekly.netAnnual / 52,
    effectiveTaxRate: gross > 0 ? ((gross - annual.netAnnual) / gross) * 100 : 0,
    totalStateCost,
  };
}

export type TakeHomeStateCopy = {
  code: SupportedState;
  name: string;
  slug: string;
  taxLabel: string;
  taxDetail: string;
  localNote: string;
  context: string[];
  sourceName: string;
  sourceUrl: string;
};

/**
 * Copy only for the states that get a full $80,000 worked example. The 50-state
 * hub uses the compact labels in app/data/states.json for the rest.
 */
export const TAKE_HOME_STATE_COPY: Record<string, TakeHomeStateCopy> = {
  NC: {
    code: "NC",
    name: "North Carolina",
    slug: "north-carolina-paycheck-calculator",
    taxLabel: "4.09% flat income tax",
    taxDetail:
      "North Carolina taxes wages at a flat 4.09% in 2026 — a 3.99% individual income-tax rate plus the 0.1% NC-30 withholding adjustment. The NC-30 annualized method subtracts a $12,750 standard deduction for single and married employees ($19,125 for head of household) and $2,500 for each NC-4 allowance before applying the rate. There is no state disability, paid-leave, or local wage tax line on a North Carolina paycheck.",
    localNote:
      "North Carolina has no city or county income tax on wages, so Charlotte, Raleigh, Durham, Greensboro, and Asheville paychecks all use the same state rate. Local differences come from employer benefits and city cost of living, not from a municipal withholding line.",
    context: [
      "The 4.09% headline rate is not the share of gross pay that goes to Raleigh. The standard deduction removes $12,750 before the rate applies, so a single filer earning $80,000 has $67,250 of NC-30 taxable wages and owes $2,750.53 of state withholding — about 3.4% of gross. Claiming NC-4 allowances lowers that figure by $102.25 per allowance.",
      "North Carolina has no state payroll premium comparable to California SDI or New Jersey TDI/FLI. The state line on a Tar Heel paycheck is income tax only, which makes the gap between gross and net smaller than in those states at the same salary. Federal income tax and FICA still do most of the damage.",
      "If you are comparing an offer in Charlotte with one in Raleigh, the state calculation is identical. The difference in take-home pay will come from salary, benefits, and local housing costs rather than from a city wage tax.",
    ],
    sourceName: "North Carolina Department of Revenue, Form NC-30 and 2026 withholding instructions",
    sourceUrl: "https://www.ncdor.gov/taxes-forms/individual-income-tax/withholding-tax",
  },
  NJ: {
    code: "NJ",
    name: "New Jersey",
    slug: "new-jersey-paycheck-calculator",
    taxLabel: "1.4%–10.75% graduated income tax + UI/WF, TDI and FLI",
    taxDetail:
      "New Jersey uses a graduated income-tax schedule with rates from 1.4% to 10.75%. Unlike North Carolina, it has no standard deduction in the payroll formula; a $1,000 personal exemption applies for each NJ-W4 allowance. Workers also pay four separate contributions: UI at 0.3825% and WF/SWF at 0.0425% on the first $44,800 of wages, plus TDI at 0.19% and FLI at 0.23% on the first $171,100.",
    localNote:
      "New Jersey has no city or county wage tax. A Newark, Jersey City, Trenton, or Camden paycheck uses the same state schedule. New York City resident tax can still apply to a New Jersey resident who lives in New York, but that is a New York filing rule, not a New Jersey payroll line.",
    context: [
      "At $80,000, a single New Jersey filer with no NJ-W4 allowances has $80,000 of taxable wages because the payroll formula does not subtract a standard deduction. Graduated rates produce $2,969.75 of state income tax. The four benefit contributions add $526.40, so the total state-level cost is $3,496.15, or 4.37% of gross pay.",
      "UI and WF/SWF stop once wages pass $44,800, while TDI and FLI continue to $171,100. The calculator spreads each annual contribution evenly across the year, so an early-year check shows slightly more and a late-year check slightly less than the average. That timing difference is normal and does not change the annual total.",
      "New Jersey income tax and TDI/FLI are separate deductions. A pay stub that shows an SDI or FLA line has not double-counted income tax; those lines fund disability and family-leave benefits, not the state general fund.",
    ],
    sourceName: "New Jersey Division of Taxation and New Jersey Department of Labor, 2026 rates",
    sourceUrl: "https://www.nj.gov/labor/ea/employer-services/rate-info/",
  },
  CA: {
    code: "CA",
    name: "California",
    slug: "california-paycheck-calculator",
    taxLabel: "1%–13.3% graduated income tax + 1.3% SDI",
    taxDetail:
      "California uses nine graduated income-tax brackets running from 1% to 13.3% in 2026. The single standard deduction is $5,706 ($11,412 for married filing jointly), and a low-income exemption test can reduce withholding to zero at lower wages. State Disability Insurance (SDI) is a separate 1.3% employee contribution with no wage ceiling in 2026.",
    localNote:
      "California cities and counties do not impose a broad wage income tax. Los Angeles, San Francisco, San Diego, and Sacramento paychecks differ because of salary, benefits, and local cost of living, not because of a municipal income-tax line. San Francisco's gross receipts and payroll expense taxes are employer taxes, not employee withholding.",
    context: [
      "At $80,000, a single California filer with no DE 4 allowances has $74,294 of taxable wages after the $5,706 standard deduction. Graduated brackets produce $3,682.78 of state income tax, and SDI adds $1,040. The combined state cost is $4,722.78, or 5.9% of gross pay — the highest of the ten states in this comparison after New York City.",
      "California's top 13.3% rate does not apply to an $80,000 salary. Most of the income sits in the 2.2%, 4.4%, 6.6%, and 8.8% brackets, which is why the effective state rate is well below the headline. A raise from $80,000 to $100,000 pushes more of each additional dollar into the 9.3% bracket.",
      "SDI is not income tax and it is not capped in 2026. It is withheld on wages even when the employee has already met the Social Security wage base, and it is reported separately on the pay stub. The calculator keeps the California income-tax line and the SDI line apart so a stub check is straightforward.",
    ],
    sourceName: "California Employment Development Department, 2026 withholding schedules and SDI rates",
    sourceUrl: "https://edd.ca.gov/en/payroll_taxes/rates_and_withholding",
  },
  NY: {
    code: "NY",
    name: "New York",
    slug: "new-york-paycheck-calculator",
    taxLabel: "4%–10.9% graduated income tax + NYC resident tax + PFL",
    taxDetail:
      "New York State uses graduated income-tax brackets from 4% to 10.9% in 2026. New York City residents pay an additional city resident income tax at 3.078%–3.876%, and Yonkers residents pay a surcharge on state tax. Paid Family Leave is a separate 0.432% employee contribution, capped at $411.91 for the year.",
    localNote:
      "New York City resident tax is the big local difference: it applies based on where you live on the pay date, not where you commute to work. A Westchester or Long Island resident working in Manhattan pays New York State tax but not the NYC resident tax. Yonkers adds its own surcharge, which this page does not model separately.",
    context: [
      "At $80,000, a single New York State filer outside New York City has $3,755.80 of state income tax and $345.60 of Paid Family Leave withholding, leaving $61,008.60 a year, or $5,084.05 a month and $2,346.48 biweekly. The state effective rate is about 4.7% after brackets and the standard deduction.",
      "A New York City resident at the same salary pays an additional $2,873.50 of city resident income tax. That drops annual take-home to $58,135.10, monthly to $4,844.59, and a biweekly check to $2,235.97 — $110.51 less per check than the same salary in Yonkers or Long Island. The city tax is the single largest geographic difference inside the New York payroll system.",
      "The NYC difference is written into this page rather than split onto a separate city URL. A separate page would compete with this one for the same 'New York paycheck calculator' query while giving users a worse answer, because the state and city lines belong on one pay stub. Use the calculator's state selector for New York City resident withholding.",
    ],
    sourceName: "New York State Department of Taxation and Finance, NYS-50-T-NYS and NYC resident tables",
    sourceUrl: "https://www.tax.ny.gov/bus/withholding/",
  },
  TX: {
    code: "TX",
    name: "Texas",
    slug: "texas-paycheck-calculator",
    taxLabel: "No state income tax on wages",
    taxDetail:
      "Texas does not impose an individual income tax on wages, so there is no state income-tax withholding line on a Texas paycheck. The only mandatory payroll taxes are federal income tax, Social Security at 6.2% up to the $184,500 wage base, and Medicare at 1.45% plus the 0.9% additional Medicare tax above $200,000.",
    localNote:
      "Texas cities and counties do not levy a wage income tax. Local sales and property taxes affect your budget, but they are not withheld from a paycheck. A Houston, Dallas, Austin, or San Antonio paycheck uses the same zero state income-tax line.",
    context: [
      "At $80,000, a single Texas filer with no 401(k) or other pre-tax deductions keeps $65,110 a year after $8,770 of federal income tax and $6,120 of FICA. That is $5,425.83 a month, $2,504.23 biweekly, and $1,252.12 a week. The effective total tax rate is 18.6%.",
      "The absence of a state income tax does not make a Texas paycheck tax-free. Federal withholding and FICA still take nearly one dollar in five at this salary. The advantage is relative: the same $80,000 in California nets $60,387 and in New York City nets $58,135 under the same assumptions.",
      "Texas funds state and local services mainly through sales and property taxes. Those costs are real, but they are not payroll withholding and do not change the net-pay figure on a stub. Compare total cost of living rather than the paycheck line alone when weighing a move.",
    ],
    sourceName: "Texas Comptroller of Public Accounts and IRS Publication 15 (Circular E)",
    sourceUrl: "https://comptroller.texas.gov/taxes/",
  },
  FL: {
    code: "FL",
    name: "Florida",
    slug: "florida-paycheck-calculator",
    taxLabel: "No state income tax on wages",
    taxDetail:
      "Florida has no individual income tax on wages, so a Florida paycheck has no state income-tax withholding line. Employees still pay federal income tax, Social Security at 6.2% up to the $184,500 wage base, and Medicare at 1.45% plus the 0.9% additional Medicare tax above $200,000.",
    localNote:
      "Florida has no state or local wage income tax. Miami, Tampa, Orlando, Jacksonville, and Tallahassee paychecks all use the same zero state income-tax line. Local sales surtaxes and property taxes affect the cost of living but are not payroll deductions.",
    context: [
      "At $80,000, a single Florida filer with no pre-tax deductions keeps $65,110 a year after $8,770 of federal income tax and $6,120 of FICA. Monthly take-home is $5,425.83, biweekly is $2,504.23, and weekly is $1,252.12.",
      "Florida is one of nine states with no wage income tax, but it is not a no-tax state overall. The state sales tax is 6%, and many counties add a discretionary surtax. Property insurance and housing costs also shape a Florida budget more than the missing income-tax line does.",
      "A Florida paycheck can still show state-level deductions that are not income tax, such as court-ordered garnishments or unemployment-insurance overpayments. Those are individual payroll items, not a statewide withholding program, and the calculator does not model them.",
    ],
    sourceName: "Florida Department of Revenue and IRS Publication 15 (Circular E)",
    sourceUrl: "https://floridarevenue.com/taxes/",
  },
  IL: {
    code: "IL",
    name: "Illinois",
    slug: "illinois-paycheck-calculator",
    taxLabel: "4.95% flat income tax",
    taxDetail:
      "Illinois taxes wages at a flat 4.95% in 2026. The payroll formula does not subtract a standard deduction; instead, each IL-W-4 allowance reduces taxable wages by $2,925. Illinois has no state disability or paid-leave premium and no local wage income tax, so the state line is income tax only.",
    localNote:
      "Illinois municipalities do not impose a local wage income tax, and Chicago does not have a city income tax on wages. A Chicago, Springfield, Naperville, or Peoria paycheck uses the same 4.95% state rate. Chicago's own taxes apply to purchases, parking, and property, not to the paycheck line.",
    context: [
      "At $80,000, a single Illinois filer with no IL-W-4 allowances owes $3,960 of state income tax — exactly 4.95% of gross because there is no standard deduction in the withholding formula. Take-home is $61,150 a year, $5,095.83 a month, and $2,351.92 biweekly.",
      "The flat rate makes Illinois easy to estimate but hard to reduce through withholding elections. Each IL-W-4 allowance is worth $144.79 a year at 4.95% of $2,925. Federal withholding, not the state line, is usually the larger lever on an Illinois check.",
      "Illinois has no state-level paid-leave or disability contribution. A paycheck may still show deductions for health insurance, a 401(k), union dues, or a commuter benefit; those are employer-plan items and are separate from the 4.95% state tax.",
    ],
    sourceName: "Illinois Department of Revenue, Form IL-700-T and 2026 withholding rate",
    sourceUrl: "https://tax.illinois.gov/forms/withholding.html",
  },
  GA: {
    code: "GA",
    name: "Georgia",
    slug: "georgia-paycheck-calculator",
    taxLabel: "4.99% flat income tax (from May 11, 2026)",
    taxDetail:
      "Georgia moved to a 4.99% flat withholding rate for pay dates on or after May 11, 2026; earlier 2026 pay dates used 5.19%. The formula subtracts a $15,000 standard deduction for single filers ($30,000 for married filing jointly when only one spouse works) and $5,000 per G-4 allowance before applying the rate. Georgia has no local wage income tax.",
    localNote:
      "Georgia has no city or county income tax on wages. Atlanta, Savannah, Augusta, Columbus, and Macon paychecks use the same state rate. The mid-year rate change is the main timing wrinkle: a paycheck dated before May 11, 2026 was withheld at the older 5.19% rate.",
    context: [
      "At $80,000, a single Georgia filer with no G-4 allowances has $65,000 of taxable wages after the $15,000 standard deduction. At 4.99%, state withholding is $3,243.50. Take-home is $61,866.50 a year, $5,155.54 a month, and $2,379.48 biweekly.",
      "The May 11 rate cut is small per check — about $130 a year on an $80,000 salary — but it matters for anyone reconciling a stub from early 2026 against the calculator's default. Set the Georgia paycheck date in the calculator to a date before May 11 to reproduce the old withholding.",
      "Georgia's standard deduction does more work than the rate at this income. Without it, 4.99% of $80,000 would be $3,992; the deduction cuts the state line by $748.50. Federal tax and FICA still account for most of the gap between gross and net.",
    ],
    sourceName: "Georgia Department of Revenue, 2026 Employer's Withholding Tax Guide",
    sourceUrl: "https://dor.georgia.gov/withholding-tax",
  },
  WA: {
    code: "WA",
    name: "Washington",
    slug: "washington-paycheck-calculator",
    taxLabel: "No income tax + Paid Leave and WA Cares premiums",
    taxDetail:
      "Washington does not tax individual wage income, so there is no state income-tax withholding line. Employees still pay two state payroll premiums: Paid Family and Medical Leave, where the employee share is 0.807% of wages (71.43% of the 1.13% total) up to $184,500, and WA Cares at 0.58% of wages with no cap. Both are separate from federal income tax and FICA.",
    localNote:
      "Washington cities and counties do not impose a wage income tax. Seattle, Spokane, Tacoma, Bellevue, and Olympia paychecks use the same zero income-tax line. Seattle's payroll expense tax is an employer tax, not an employee withholding line.",
    context: [
      "At $80,000, a single Washington filer has no state income tax but pays $645.62 of Paid Leave and $464 of WA Cares, for $1,109.73 of state payroll premiums. Take-home is $64,000.27 a year, $5,333.36 a month, and $2,461.55 biweekly.",
      "WA Cares is long-term-care insurance, not income tax. Workers who have private long-term-care coverage or meet another exemption can apply to opt out; without an approved exemption, the 0.58% premium applies to every dollar of wages. Paid Leave stops at the Social Security wage base.",
      "Because Washington has no income tax, the state line on a paycheck is small relative to California or New Jersey, but it is not zero. The calculator separates the two premium lines from federal withholding so the net figure is not mistaken for a pure no-tax state.",
    ],
    sourceName: "Washington State Employment Security Department and WA Cares Fund, 2026 rates",
    sourceUrl: "https://paidleave.wa.gov/employers/",
  },
  OH: {
    code: "OH",
    name: "Ohio",
    slug: "ohio-paycheck-calculator",
    taxLabel: "1.6%–3.4% graduated income tax + local taxes",
    taxDetail:
      "Ohio uses a graduated state income tax. For pay dates on or after August 1, 2026, the rates are 1.6% up to $26,050, 2.99% from $26,050 to $100,000, and 3.4% above $100,000; earlier 2026 pay dates used a 1.775% bottom rate and a 3.64% top rate. The formula subtracts $650 per Ohio IT 4 exemption. Municipal and school-district income taxes are separate and depend on where you work and live.",
    localNote:
      "Ohio local tax is the big variable. Columbus, Cleveland, Toledo, Akron, and Dayton charge 2.5% municipal income tax on wages; many suburbs charge less and townships usually charge nothing. School-district income tax depends on your home address. The calculator includes local tax only when you enter a municipal or school rate.",
    context: [
      "At $80,000, a single Ohio filer with no IT 4 exemptions owes $2,029.82 of state income tax under the August 2026 table. Without any local rate, take-home is $63,080.18 a year, $5,256.67 a month, and $2,426.16 biweekly.",
      "Add Columbus's 2.5% municipal rate and the picture changes by $2,000 a year: take-home falls to $61,080.18, or $2,349.24 biweekly. That local line can be larger than the state income tax itself, which is why an Ohio paycheck is hard to compare without knowing the work city.",
      "Ohio municipal tax generally follows Medicare wages, so a traditional 401(k) lowers the state line but not the city line. School-district tax follows the home address, not the workplace. Enter both rates in the calculator when you know them; otherwise treat the result as state-only.",
    ],
    sourceName: "Ohio Department of Taxation, 2026 withholding tables and municipal tax information",
    sourceUrl: "https://tax.ohio.gov/business/employer-withholding",
  },
};

export const TAKE_HOME_DETAIL_CODES = new Set(Object.keys(TAKE_HOME_STATE_COPY));
