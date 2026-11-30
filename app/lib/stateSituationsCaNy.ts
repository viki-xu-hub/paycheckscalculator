// California and New York configs for the state situation pages. The prose is written
// for each page rather than shared with Illinois, Ohio or Florida. Every dollar figure
// is computed from the payroll engine, so it moves with the January tax-table update.

import { calculatePaycheck, stateWithholding2026, type FilingStatus, type SupportedState } from "./payroll";
import {
  NY_CSSA_INCOME_CAP,
  NY_CSSA_PERCENT,
  NY_POVERTY_LEVEL,
  NY_SELF_SUPPORT_RESERVE,
  bonusFlatMethod,
  californiaGuidelineSupport,
  dependentCreditAnnual,
  newYorkCssaBasicSupport,
  stateBonusPremium,
  withStateBonusTax,
} from "./paycheckExtras";
import type { SituationState } from "./stateSituations";

const usd = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
const usd0 = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const pct = (share: number, digits = 2) => `${(share * 100).toFixed(digits)}%`;

const EXAMPLE_SALARY = 75000;
const LAST_MODIFIED = "2026-11-07";

function flatBonus(state: SupportedState, stateRate: number, bonus: number, salary = EXAMPLE_SALARY) {
  const premium = stateBonusPremium({ state, bonus, regularAnnualWages: salary, status: "single" });
  return withStateBonusTax(bonusFlatMethod({ bonus, regularAnnualWages: salary }), bonus * stateRate, premium);
}

function stateTaxPerCheck(state: SupportedState, status: FilingStatus, allowances: number, salary = EXAMPLE_SALARY) {
  return stateWithholding2026(state, salary, status, allowances, { payrollWagesAnnual: salary, payPeriods: 26 }).incomeTax / 26;
}

/* ------------------------------------------------------------------ California */

const CA_BONUS_RATE = 0.1023;
const CA_OTHER_SUPPLEMENTAL_RATE = 0.066;
const CA_SDI_RATE = 0.013;
const CA_SUPPORT_FEE = 1.5;

// 2026 California amounts used in the dependents-page explainer.
const CA_STD_SINGLE = 5706;
const CA_STD_MARRIED = 11412;
const CA_DEPENDENT_CREDIT = 491; // FTB 2026 indexing memo; a return credit, not the DE 4 allowance
const ca75Married = calculatePaycheck({ grossAnnual: EXAMPLE_SALARY, frequency: "biweekly", status: "married", state: "CA", stateAllowances: 2 });
const fl75Married = calculatePaycheck({ grossAnnual: EXAMPLE_SALARY, frequency: "biweekly", status: "married", state: "FL" });

const CA_ALLOWANCE_YEAR = (stateTaxPerCheck("CA", "married", 2) - stateTaxPerCheck("CA", "married", 3)) * 26;
const CA_ALLOWANCE_CHECK = CA_ALLOWANCE_YEAR / 26;
const CA_FLAT_TOTAL = 0.22 + CA_BONUS_RATE + CA_SDI_RATE + 0.0765;
const caBonus5k = flatBonus("CA", CA_BONUS_RATE, 5000);
const CA_LARGE_BONUS = 50000;

const caNoForm = stateTaxPerCheck("CA", "single", 0);
const caMarriedTwo = stateTaxPerCheck("CA", "married", 2);
const caMarriedFour = stateTaxPerCheck("CA", "married", 4);

// One DE 4 line 1b allowance takes $1,000 off wages instead of a fixed amount off the tax.
const caEstimatedAllowanceRow = (salary: number) => {
  const regular = stateTaxPerCheck("CA", "single", 1, salary) - stateTaxPerCheck("CA", "single", 2, salary);
  const estimated = stateTaxPerCheck("CA", "single", 1, salary) - stateTaxPerCheck("CA", "single", 1, salary - 1000);
  return [usd0(salary), usd(regular * 26), usd(estimated * 26)];
};

const caSupportExample = (time: number) => {
  const high = 5000;
  const total = 8000;
  const { fraction, k, support } = californiaGuidelineSupport({ highNetMonthly: high, totalNetMonthly: total, highEarnerTime: time });
  return [pct(time, 0), fraction.toFixed(3), k.toFixed(3), usd0(support)];
};

export const CALIFORNIA_SITUATIONS: SituationState = {
  code: "CA",
  name: "California",
  slug: "california",
  pillarPath: "/california-paycheck-calculator",
  noIncomeTax: false,
  lastModified: LAST_MODIFIED,
  calcDefaults: { retirementPercent: 0, preTaxPerPaycheck: 0 },
  premium: {
    label: "California SDI",
    short: "SDI",
    rate: CA_SDI_RATE,
    rateText: "1.3%",
    note: "No wage cap since January 1, 2024",
    disposableWhy: "Required by California law",
  },
  bonus: {
    title: "California Paycheck Calculator With Bonus (10.23% Rate)",
    description:
      "California paycheck calculator with bonus: see what is left after 22% federal, the 10.23% California rate, 1.3% SDI and FICA on a separate or combined check.",
    supplementalRate: CA_BONUS_RATE,
    rateLabel: "10.23% California bonus rate",
    readingNote: "California's flat rate is high enough that the aggregate method can hold back slightly less on a small bonus, then far more as the bonus grows. Neither method changes the tax you owe.",
    headline: `California withholds 10.23% on a bonus paid on its own check, plus 1.3% SDI, while other supplemental pay such as commissions gets 6.6%.`,
    stateRule: [
      "California has two flat supplemental rates, and the label on the payment decides which one applies. EDD information sheet DE 231PS sets 10.23% for bonuses and stock options and 6.6% for other supplemental wages. Neither rate gives any credit for the allowances on your DE 4.",
      "The flat rate is only an option when the bonus is paid apart from regular wages. When the two arrive together, DE 231PS tells the employer to add them up and treat the total as one wage payment for the regular pay period, which is what the \"Added to a paycheck\" setting above does. On a separate check, the employer may instead figure the tax on the bonus plus your latest regular pay and subtract what was already withheld.",
      `SDI is the line people forget. California takes 1.3% of the whole bonus for State Disability Insurance under either method, and the wage cap ended on January 1, 2024, so a ${usd0(CA_LARGE_BONUS)} bonus costs ${usd0(CA_LARGE_BONUS * CA_SDI_RATE)} in SDI even at a high salary. SDI is a separate program charge, so unlike income tax withholding it is not settled on Form 540.`,
    ],
    keepMore: `A traditional 401(k) deferral from a bonus avoids both the 22% federal withholding and the 10.23% California withholding, which keeps about ${usd((0.22 + CA_BONUS_RATE) * 1000)} per $1,000 deferred out of withholding. SDI, Social Security and Medicare still apply to the deferred amount.`,
    keepMoreList: [
      "Ask HR whether your 401(k) election applies to bonuses, and whether the plan allows a separate bonus deferral rate.",
      "Do not count on an HSA for California savings. California has not adopted the federal HSA rules, so HSA contributions stay in California wages even when they lower federal withholding.",
      "Divide the California line on your bonus stub by the gross bonus. About 10.23% means the flat bonus rate; about 6.6% means payroll coded the payment as other supplemental pay.",
      "Leave your DE 4 alone for a one-time bonus. Any over-withholding is settled on Form 540.",
    ],
    sources: [
      { label: "EDD Information Sheet DE 231PS (supplemental wage payments)", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de231ps.pdf" },
      { label: "EDD rates and withholding (2026 SDI rate)", url: "https://edd.ca.gov/en/payroll_taxes/rates_and_withholding/" },
      { label: "Franchise Tax Board analysis of AB 781 (California HSA nonconformity)", url: "https://www.ftb.ca.gov/tax-pros/law/legislation/2025-2026/AB781-032825.pdf" },
    ],
    faqs: [
      {
        q: "How much is a bonus taxed in California?",
        a: `On a separate check, withholding is usually 22% federal, 10.23% California, 1.3% SDI and 7.65% Social Security and Medicare, about ${pct(CA_FLAT_TOTAL)} in all. A $5,000 California bonus at those rates leaves about ${usd0(caBonus5k.net)}. The income tax part is a prepayment that gets settled when you file.`,
      },
      {
        q: "Why is the California bonus rate 10.23% when commissions are 6.6%?",
        a: "California law sets a higher flat rate for bonuses and stock options than for other supplemental wages. It only affects how much is held back on the check. Bonuses and commissions are both ordinary wages on Form 540, so the rate you see on the stub is not the rate you finally pay.",
      },
      {
        q: "Is 10.23% the California tax I actually owe on my bonus?",
        a: "Not necessarily. It is a flat withholding rate rather than a tax bracket. Your bonus is added to your other income on Form 540 and taxed at your normal California rates. If 10.23% was more than the tax on that income, the difference comes back as a refund or a smaller balance due.",
      },
      {
        q: "Does California SDI apply to bonuses?",
        a: `Yes. SDI applies to bonuses at the same 1.3% as regular wages, with no wage cap, so a $5,000 bonus pays ${usd0(5000 * CA_SDI_RATE)} and a ${usd0(CA_LARGE_BONUS)} bonus pays ${usd0(CA_LARGE_BONUS * CA_SDI_RATE)}. EDD has announced a 1.4% rate for 2027, which would raise the charge on the same bonus next year.`,
      },
      {
        q: "Are stock options and RSUs withheld at the California bonus rate?",
        a: "DE 231PS names stock options at the 10.23% rate. It does not mention RSUs by name, so check the state line on your vest confirmation to see the rate your employer used. Either way, the final tax is set on your return rather than by the flat rate.",
      },
    ],
    extras: [
      {
        kicker: "THE TWO CALIFORNIA RATES",
        heading: "10.23% or 6.6%: Which California Bonus Rate Applies",
        placement: "afterRule",
        intro: `The same $5,000 is withheld at ${usd(5000 * CA_BONUS_RATE)} as a bonus and ${usd(5000 * CA_OTHER_SUPPLEMENTAL_RATE)} as a commission. The ${usd(5000 * (CA_BONUS_RATE - CA_OTHER_SUPPLEMENTAL_RATE))} gap changes the size of the check, not the tax on your return.`,
        table: {
          caption: "Flat rates from EDD DE 231PS. They apply only when the payment is made apart from regular wages.",
          head: ["Payment type", "Flat California rate", "Withheld on $5,000"],
          rows: [
            ["Bonus", "10.23%", usd(5000 * CA_BONUS_RATE)],
            ["Stock options", "10.23%", usd(5000 * CA_BONUS_RATE)],
            ["Commissions", "6.6%", usd(5000 * CA_OTHER_SUPPLEMENTAL_RATE)],
            ["Overtime pay", "6.6%", usd(5000 * CA_OTHER_SUPPLEMENTAL_RATE)],
            ["Sales awards", "6.6%", usd(5000 * CA_OTHER_SUPPLEMENTAL_RATE)],
            ["Back pay and retroactive raises", "6.6%", usd(5000 * CA_OTHER_SUPPLEMENTAL_RATE)],
            ["Vacation pay on top of regular wages", "6.6%", usd(5000 * CA_OTHER_SUPPLEMENTAL_RATE)],
          ],
        },
      },
      {
        kicker: "LARGE BONUSES",
        heading: "Why a Large California Bonus Changes With Your Salary",
        placement: "afterExamples",
        intro: `Social Security stops at the $184,500 wage base and Additional Medicare starts at $200,000, but California SDI never stops. Here is the same ${usd0(CA_LARGE_BONUS)} bonus on a separate check at three salaries.`,
        table: {
          caption: "Single filer, flat 22% federal and 10.23% California withholding on a separate check. Federal and California lines are the same in every row.",
          head: ["Salary", "Social Security", "Medicare", "SDI", "Take-home"],
          rows: [75000, 150000, 200000].map(salary => {
            const row = flatBonus("CA", CA_BONUS_RATE, CA_LARGE_BONUS, salary);
            return [usd0(salary), usd0(row.socialSecurity), usd0(row.medicare), usd0(row.statePremium), usd0(row.net)];
          }),
        },
      },
    ],
  },
  dependents: {
    formName: "DE 4",
    unit: "allowances",
    perDependent: null,
    personalLabel: "DE 4 allowances for you and your spouse",
    defaultPersonal: 1,
    calcDefaultPersonal: 2,
    examplePersonal: 2,
    exampleNote: ", DE 4 status Married (one income), two allowances for the couple plus one per child",
    valueLabel: `${usd(CA_ALLOWANCE_YEAR)} off the tax`,
    calcNote: `Each DE 4 regular allowance takes ${usd(CA_ALLOWANCE_YEAR)} a year off California withholding. SDI does not change.`,
    headline: `Each dependent on California Form DE 4 takes ${usd(CA_ALLOWANCE_YEAR)} a year off state withholding, about ${usd(CA_ALLOWANCE_CHECK)} per bi-weekly check, at any salary.`,
    stateRule: [
      "Worksheet A of Form DE 4 counts one allowance for you, one for your spouse if your spouse is not claiming it separately, one each for blindness, and one for each dependent. The total goes on line 1a, labeled Regular Withholding Allowances.",
      `A California regular allowance works as a tax credit. Method B figures the tax first and then subtracts ${usd(CA_ALLOWANCE_YEAR)} per allowance, so the saving is the same at $40,000 as at $400,000, as long as there is California tax left to reduce. That is about ${usd(CA_ALLOWANCE_CHECK)} on a bi-weekly check.`,
      "California does not read your federal Form W-4. Since 2020 the W-4 has been used for federal withholding only, and the DE 4 instructions say that without a completed form the employer must use Single with zero allowances, even if you are married with children.",
    ],
    updateNote: "In California, give payroll a new DE 4 the same day you change your W-4. If you have a working spouse or a second job, the DE 4 says to claim allowances with one employer only, and that withholding is usually most accurate when they all go on the highest-paying job.",
    sources: [
      { label: "EDD Form DE 4 (2026)", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de4.pdf" },
      { label: "EDD California Withholding Schedules for 2026, Method B", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/26methb.pdf" },
      { label: "EDD rates and withholding (2026)", url: "https://edd.ca.gov/en/payroll_taxes/rates_and_withholding/" },
    ],
    faqs: [
      {
        q: "How many allowances should I claim on the California DE 4 with kids?",
        a: "Worksheet A adds one for you, one for a spouse who is not claiming separately, and one for each dependent. A married couple on one income with two children enters 4 on line 1a. Line 1b is a separate count for people who itemize, so children do not go there.",
      },
      {
        q: "How much does one child add to a California paycheck?",
        a: `On a bi-weekly check, about ${usd(2200 / 26)} from the federal W-4 credit plus ${usd(CA_ALLOWANCE_CHECK)} from the DE 4 allowance, or ${usd(2200 / 26 + CA_ALLOWANCE_CHECK)} together, as long as federal withholding is large enough to absorb the credit. Almost all of the gain comes from the federal side.`,
      },
      {
        q: "Do I need a DE 4 if I already filled out a federal W-4?",
        a: `Yes. The W-4 controls federal withholding only. Without a DE 4, your employer must withhold California tax as if you were single with no allowances. At ${usd0(EXAMPLE_SALARY)} that is ${usd(caNoForm)} per bi-weekly check, against ${usd(caMarriedFour)} for a married parent of two who filed the form.`,
      },
      {
        q: "Why is a California dependent worth the same at every salary?",
        a: `Because each regular allowance subtracts a fixed ${usd(CA_ALLOWANCE_YEAR)} from the computed tax instead of removing wages from it. A higher tax bracket does not make it worth more. Line 1b allowances work the other way: they remove $1,000 of wages, so their value does rise with your bracket.`,
      },
      {
        q: "What should two working parents enter on the DE 4?",
        a: "Each checks Single or Married (with two or more incomes). Then figure the total allowances once and claim them with one employer, usually the higher-paying job, with zero on the other. Claiming the same children on both forms can leave you under-withheld at filing time.",
      },
    ],
    extras: [
      {
        kicker: "NO DE 4 ON FILE",
        heading: "What Happens to a California Paycheck If You Only Update the W-4",
        placement: "afterRule",
        intro: `California's default is the part that surprises new parents. Here is California income tax on the same ${usd0(EXAMPLE_SALARY)} bi-weekly paycheck, depending on what payroll has on file.`,
        table: {
          caption: "California withholding only. Federal withholding and 1.3% SDI are not affected by the DE 4.",
          head: ["Form on file", "California tax / check", "California tax / year"],
          rows: [
            ["No DE 4: Single, zero allowances", usd(caNoForm), usd0(caNoForm * 26)],
            ["DE 4: Married (one income), 2 allowances", usd(caMarriedTwo), usd0(caMarriedTwo * 26)],
            ["DE 4: Married (one income), 4 allowances (two children)", usd(caMarriedFour), usd0(caMarriedFour * 26)],
          ],
        },
        note: `Filing the form is worth ${usd(caNoForm - caMarriedFour)} per check here, far more than the ${usd(CA_ALLOWANCE_CHECK * 2)} the two children add by themselves. Over-withheld tax comes back when you file Form 540, but only then.`,
      },
      {
        kicker: "LINE 1A VS LINE 1B",
        heading: "California Dependents on the DE 4: Line 1a vs Line 1b",
        placement: "afterExamples",
        intro: "Children belong on line 1a. Line 1b comes from Worksheet B and is for people who plan to itemize, claim adjustments to income, or have large nonwage income. It earns one allowance for each $1,000 of estimated deductions above the standard deduction, and it works differently on your check.",
        table: {
          caption: "Annual California withholding saved by one more allowance, single status, calculated from the 2026 Method B schedules. The calculator above models line 1a only.",
          head: ["Salary", "One line 1a allowance", "One line 1b allowance"],
          rows: [50000, EXAMPLE_SALARY, 120000, 250000].map(caEstimatedAllowanceRow),
        },
        paragraphs: [
          "Method B subtracts a line 1b allowance from wages before the tax is figured, so its value follows your bracket. It also earns no tax credit, which is why one line 1b allowance is worth less than one line 1a allowance at every salary in this table.",
          "California's dependent exemption credit and Young Child Tax Credit are claimed on your state return, so they do not appear on this calculator or on your pay stub. The DE 4 penalty applies to allowances with no reasonable basis, so count only the dependents you will actually claim.",
        ],
      },
      {
        kicker: "PIT, SDI, DEDUCTION AND EXEMPTION",
        heading: "California Income Tax, SDI, Standard Deduction and the Dependent Exemption",
        placement: "afterExamples",
        intro:
          "Four California numbers explain most of the difference between this page and the Florida or Texas version: the PIT brackets, the SDI rate, the standard deduction, and the dependent exemption. They are easy to mix up because three of them are credits or deductions rather than a flat percentage of pay.",
        table: {
          caption: "California 2026 withholding and return amounts used on this page.",
          head: ["Item", "2026 amount", "How it affects a paycheck"],
          rows: [
            ["California PIT", "1% to 13.3%", "Graduated; at $75,000 single the last dollar is in the 8% bracket, while married filing jointly it is in the 4% bracket"],
            ["Standard deduction", `${usd0(CA_STD_SINGLE)} single / ${usd0(CA_STD_MARRIED)} married`, "Subtracted before the PIT brackets; it is not a per-dependent amount"],
            ["SDI", "1.3% of wages, no cap", `Separate from income tax; ${usd0(EXAMPLE_SALARY * CA_SDI_RATE)} a year at ${usd0(EXAMPLE_SALARY)}, or ${usd(EXAMPLE_SALARY * CA_SDI_RATE / 26)} per biweekly check`],
            ["DE 4 regular allowance", `${usd(CA_ALLOWANCE_YEAR)} off the computed tax`, `One per dependent; about ${usd(CA_ALLOWANCE_CHECK)} per biweekly check`],
            ["Dependent exemption credit", `${usd0(CA_DEPENDENT_CREDIT)} per dependent`, "Claimed on Form 540; a different number from the DE 4 withholding allowance"],
            ["Low-income exemption", "$18,896 single / $37,791 married", "No California income tax below this wage level"],
          ],
        },
        paragraphs: [
          "The PIT is progressive, so the rate that matters on a paycheck is the marginal rate on the last dollar, not the top rate in the table. At $75,000 single, taxable income after the standard deduction is $69,294, which puts the last dollar in the 8% bracket. Married filing jointly, taxable income is $63,588 and the last dollar is in the 4% bracket. That is why two parents on the same salary can see different California withholding even before the DE 4 allowances are counted.",
          "SDI is the line that surprises people moving from Florida or Texas. It is 1.3% of every dollar of wages, with no wage cap, and dependents do not reduce it. At $75,000 it is $975 a year, or $37.50 per biweekly check. It is not income tax, it is not refunded on Form 540, and it is withheld even when the California income tax line is zero.",
          "The standard deduction is a deduction; the exemption is a credit. The DE 4 allowance is the paycheck version of the credit: each regular allowance subtracts $168.30 from the computed annual tax, about $6.47 per biweekly check, and it is worth the same at every salary as long as there is California tax left to reduce. The return claims a dependent exemption credit of $491 per dependent for 2026, which is a different number from the $168.30 withholding allowance. Do not add the two together on a paycheck estimate.",
          `Compare the result with Florida and Texas. At ${usd0(EXAMPLE_SALARY)} married with two children and two DE 4 allowances, California withholding is ${usd0(ca75Married.stateIncomeTax)} a year plus ${usd0(ca75Married.statePayrollPremiums)} SDI, for a net of ${usd0(ca75Married.netAnnual)}. The same salary in Florida or Texas nets ${usd0(fl75Married.netAnnual)}, a difference of ${usd0(fl75Married.netAnnual - ca75Married.netAnnual)}. That gap is the state income tax plus SDI, and it is why this page carries four California-only sections the no-tax states do not need.`,
        ],
        note: "The calculator models the DE 4 withholding allowance, not the return credit. The exemption credit and the Young Child Tax Credit are claimed on Form 540.",
      },
    ],
  },
  childSupport: {
    statute: "Family Code 5235 (earnings assignment orders)",
    guidelineStatute: "Family Code 4055",
    fee: { kind: "perPayment", amount: CA_SUPPORT_FEE, label: "California employer fee ($1.50 per payment)" },
    description:
      "California paycheck calculator with child support: estimate 2026 take-home pay after support withholding, the 50% state limit, SDI and the $1.50 payment fee.",
    flatShare: 0.5,
    limitName: "California",
    limitParagraph:
      "California's cap is simpler than the federal one. The Department of Child Support Services tells employers to withhold no more than 50% of net disposable earnings, without the federal 60% and 65% tiers. Code of Civil Procedure 706.052 uses the same one-half measure for support withholding orders, and lets a court order a different division on motion, within the federal limit.",
    disposableCaption: "Disposable earnings follow the federal definition in 15 U.S.C. 1672, the one cited by California Code of Civil Procedure 706.052.",
    headline: "California sets support with the Family Code 4055 formula, then your employer can withhold up to 50% of net disposable earnings to pay it.",
    guideline: [
      "Family Code 4055 sets one statewide formula: CS = K[HN − (H%)(TN)]. HN is the high earner's net monthly disposable income, TN is both parents' combined net, H% is the share of time the children spend with the high earner, and K is the portion of income allocated to support. The current version took effect on September 1, 2024.",
      "Net disposable income is not gross pay. Family Code 4059 subtracts state and federal income tax actually payable, FICA, state disability insurance premiums, health insurance premiums, and mandatory union dues or retirement contributions. Because the result depends on both parents and on time-share, this calculator starts from the amount in your order. The Department of Child Support Services publishes the official guideline calculator.",
    ],
    withholding: [
      "The order reaches your employer as an Income Withholding for Support, also called a wage assignment. Your employer deducts the amount from each paycheck and sends it to the California State Disbursement Unit, and California businesses must pay electronically. When a check cannot cover everything, current support is paid first.",
      `Family Code 5235 lets the employer take a further ${usd(CA_SUPPORT_FEE)} from your earnings for each payment it makes under the order. On 26 bi-weekly paychecks that comes to ${usd(CA_SUPPORT_FEE * 26)} a year.`,
    ],
    agency: "California Department of Child Support Services (DCSS)",
    sources: [
      { label: "California Family Code 4055 (guideline formula)", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=FAM&sectionNum=4055" },
      { label: "California Family Code 4059 (net disposable income)", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=FAM&sectionNum=4059" },
      { label: "California Family Code 5235 ($1.50 employer deduction)", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=FAM&sectionNum=5235" },
      { label: "California Code of Civil Procedure 706.052", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=706.052" },
      { label: "California DCSS employer FAQs (50% limit)", url: "https://dcss.ca.gov/employer-faqs/" },
      { label: "California DCSS payment information (bonuses and lump sums)", url: "https://dcss.ca.gov/payment-information/" },
    ],
    faqs: [
      {
        q: "How much can be taken from a California paycheck for child support?",
        a: "California DCSS tells employers to withhold up to 50% of net disposable earnings. That is pay after federal and California income tax, Social Security, Medicare and SDI. If the order is larger, the employer sends what the limit allows and the rest becomes past-due support.",
      },
      {
        q: "What is the $1.50 fee next to child support on my California pay stub?",
        a: `Family Code 5235 allows your employer to deduct ${usd(CA_SUPPORT_FEE)} from your earnings for each support payment it makes. It is an employer processing charge, so it does not count toward your support balance. If you are paid bi-weekly and one payment goes out per check, that is ${usd(CA_SUPPORT_FEE * 26)} a year.`,
      },
      {
        q: "Does California SDI lower the amount that can be withheld for child support?",
        a: `A little. SDI is a required deduction, so it comes out before the 50% limit is applied. On ${usd0(EXAMPLE_SALARY)}, SDI is ${usd(EXAMPLE_SALARY * CA_SDI_RATE / 26)} per bi-weekly check, which lowers the limit by half of that. The order itself stays the same unless a court changes it.`,
      },
      {
        q: "How is child support calculated in California?",
        a: "With the Family Code 4055 formula, CS = K[HN − (H%)(TN)], using both parents' net disposable income and the time the children spend with the higher earner. The calculator on this page does not estimate that amount; it shows what your check looks like once the ordered amount is withheld.",
      },
      {
        q: "Can a California bonus be taken for child support?",
        a: "Yes. DCSS says bonus and lump sum payments are considered income and may be garnished, and it lists commissions among the examples. Employers can report upcoming lump sums to DCSS, which may issue a separate Bonus/Lump Sum withholding order.",
      },
    ],
    extras: [
      {
        kicker: "THE FORMULA IN ONE EXAMPLE",
        heading: "How Time-Share Moves a California Support Amount",
        placement: "afterRule",
        intro: `Suppose the high earner has ${usd0(5000)} a month in net disposable income and the other parent ${usd0(3000)}, with one child. Combined net of ${usd0(8000)} puts the income fraction at 0.250, and the only thing that changes below is parenting time.`,
        table: {
          caption: "Illustration of Family Code 4055 for one child, before any add-ons or low-income adjustment. A court order or the DCSS calculator sets the real figure.",
          head: ["Time with high earner (H%)", "Income fraction", "K", "Monthly support"],
          rows: [0, 0.2, 0.3, 0.5].map(caSupportExample),
        },
        note: "Moving from 20% to 50% of parenting time cuts this example by nearly two-thirds, which is why time-share comes up so often in California support cases.",
      },
      {
        kicker: "BONUSES AND JOB CHANGES",
        heading: "California Lump Sums and Leaving a Job With a Support Order",
        placement: "afterExamples",
        bullets: [
          "Bonus and lump sum payments count as income under DCSS guidance. Expect a separate withholding order if your employer reports one.",
          "If you leave, your employer must notify the child support office no later than the date of the next payment, with your new employer's details if it knows them.",
          "Your employer should not stop withholding on its own. It keeps deducting until DCSS sends official notice or your employment ends.",
        ],
      },
    ],
  },
};

/* ------------------------------------------------------------------- New York */

const NY_BONUS_RATE = 0.117;
const NYC_BONUS_RATE = 0.0425;
const NY_PFL_RATE = 0.00432;
const NY_PFL_MAX = 411.91;

const NY_FLAT_TOTAL = 0.22 + NY_BONUS_RATE + NY_PFL_RATE + 0.0765;
const NYC_FLAT_TOTAL = NY_FLAT_TOTAL + NYC_BONUS_RATE;
const nyFlat = (bonus: number, salary = EXAMPLE_SALARY) => flatBonus("NY", NY_BONUS_RATE, bonus, salary);
const nycFlat = (bonus: number, salary = EXAMPLE_SALARY) => flatBonus("NYC", NY_BONUS_RATE + NYC_BONUS_RATE, bonus, salary);
const ny5k = nyFlat(5000);
const nyc5k = nycFlat(5000);
const nyc10k = nycFlat(10000);
const pflOnSalary = EXAMPLE_SALARY * NY_PFL_RATE;
const pflRoom = NY_PFL_MAX - pflOnSalary;
const pflCapSalary = Math.round(NY_PFL_MAX / NY_PFL_RATE / 10) * 10;

const nyAllowanceCheck = stateTaxPerCheck("NY", "married", 0) - stateTaxPerCheck("NY", "married", 1);
const nycAllowanceCheck = stateTaxPerCheck("NYC", "married", 0) - stateTaxPerCheck("NYC", "married", 1);
const nyCreditAllowancesGain = stateTaxPerCheck("NY", "married", 2) - stateTaxPerCheck("NY", "married", 5);

// Married filing jointly, one allowance per child, W-4 Step 3 credit applied.
function nyKidsRow(children: number) {
  const run = (state: SupportedState) => {
    const paycheck = calculatePaycheck({ grossAnnual: EXAMPLE_SALARY, frequency: "biweekly", status: "married", state, stateAllowances: children });
    const { credit } = dependentCreditAnnual({ qualifyingChildren: children, otherDependents: 0, annualIncome: EXAMPLE_SALARY, status: "married" });
    return { tax: paycheck.stateIncomeTax / 26, net: (paycheck.netAnnual + Math.min(paycheck.federal, credit)) / 26 };
  };
  const upstate = run("NY");
  const city = run("NYC");
  return [children === 1 ? "1 child" : `${children} children`, usd(upstate.tax), usd(upstate.net), usd(city.tax), usd(city.net)];
}

const PAYOR_GROSS = 75000;
const OTHER_GROSS = 50000;
const cssaOne = newYorkCssaBasicSupport({ payorGross: PAYOR_GROSS, otherGross: OTHER_GROSS, children: 1 });
const nycLocalTax = (gross: number) =>
  stateWithholding2026("NYC", gross, "single", 0).incomeTax - stateWithholding2026("NY", gross, "single", 0).incomeTax;
const cssaOneNyc = newYorkCssaBasicSupport({
  payorGross: PAYOR_GROSS,
  otherGross: OTHER_GROSS,
  children: 1,
  payorLocalTax: nycLocalTax(PAYOR_GROSS),
  otherLocalTax: nycLocalTax(OTHER_GROSS),
});

export const NEW_YORK_SITUATIONS: SituationState = {
  code: "NY",
  name: "New York",
  slug: "new-york",
  pillarPath: "/new-york-paycheck-calculator",
  noIncomeTax: false,
  lastModified: LAST_MODIFIED,
  calcDefaults: { retirementPercent: 0, preTaxPerPaycheck: 0 },
  premium: {
    label: "New York Paid Family Leave",
    short: "PFL",
    rate: NY_PFL_RATE,
    rateText: "0.432%",
    note: `Stops at ${usd(NY_PFL_MAX)} for 2026`,
    disposableWhy: "State payroll program, counted as required here",
  },
  localVariant: {
    code: "NYC",
    name: "NYC",
    supplementalRate: NYC_BONUS_RATE,
    outsideLabel: "Outside New York City",
    insideLabel: "New York City resident",
  },
  bonus: {
    title: "New York Paycheck Calculator With Bonus (11.7% + NYC 4.25%)",
    description:
      "New York paycheck calculator with bonus: see take-home after 22% federal, 11.7% state, NYC's 4.25%, Paid Family Leave and FICA under both bonus tax methods.",
    localRow: ["New York City income tax", "4.25% (city residents)", "Switch it on in the calculator"],
    supplementalRate: NY_BONUS_RATE,
    rateLabel: "11.70% New York supplemental rate",
    readingNote: "New York's flat 11.70% is high enough that the aggregate method can hold back less on a small bonus, then more as the bonus grows. Neither method changes the tax you owe.",
    headline: `New York State withholds 11.70% on a bonus paid separately, and New York City residents add 4.25%, so a NYC bonus can lose about ${pct(NYC_FLAT_TOTAL, 0)} to withholding.`,
    stateRule: [
      "Publication NYS-50-T-NYS gives employers two options when a bonus is paid separately or shown as its own amount: withhold a flat 11.70%, or add the bonus to your most recent regular wages, figure the tax on the total, and subtract what was already withheld. A bonus blended into regular wages with no separate amount is taxed as one payment for the pay period.",
      "New York City residents pay a second layer. Publication NYS-50-T-NYC sets the city's supplemental rate at 4.25% on the same terms. It follows where you live, which is why Form IT-2104 asks if you are a city resident: someone who only commutes into Manhattan does not pay it. Yonkers has its own rules, which this calculator does not add.",
      `New York Paid Family Leave also comes out of a bonus at 0.432%, but it stops at ${usd(NY_PFL_MAX)} for the year. A ${usd0(EXAMPLE_SALARY)} salary already uses ${usd(pflOnSalary)} of that cap, so only the next ${usd(pflRoom)} can come from a bonus, and anyone earning about ${usd0(pflCapSalary)} or more pays no extra PFL at all.`,
    ],
    keepMore: `A traditional 401(k) deferral from a bonus avoids 22% federal and 11.70% state withholding, about ${usd((0.22 + NY_BONUS_RATE) * 1000)} per $1,000 deferred, and city residents keep another ${usd(NYC_BONUS_RATE * 1000)} out of NYC withholding. Social Security, Medicare and PFL still apply to the deferred amount.`,
    keepMoreList: [
      "Ask HR whether your 401(k) election applies to bonuses, or whether the plan takes a separate bonus percentage.",
      "If you moved out of New York City, give payroll a new IT-2104 before the bonus date, since city withholding follows the residency answer on that form.",
      "Compare the state line on your bonus stub with the gross bonus. Exactly 11.70% is the flat method; anything else usually means your employer used the combined-wage method.",
      "Leave your IT-2104 alone for a one-time bonus. Over-withholding is settled on your Form IT-201.",
    ],
    sources: [
      { label: "NYS-50-T-NYS (1/26), New York State withholding tables", url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nys.pdf" },
      { label: "NYS-50-T-NYC (1/26), New York City withholding tables", url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nyc.pdf" },
      { label: "New York Paid Family Leave 2026 rates", url: "https://paidfamilyleave.ny.gov/2026" },
    ],
    faqs: [
      {
        q: "How much is a bonus taxed in New York?",
        a: `Outside New York City, a separate-check bonus is usually withheld at 22% federal, 11.70% state, 7.65% Social Security and Medicare, and 0.432% Paid Family Leave, about ${pct(NY_FLAT_TOTAL)} in all. A $5,000 bonus at those rates leaves about ${usd0(ny5k.net)}. Withholding is a prepayment, and your return settles the final tax.`,
      },
      {
        q: "How much is a bonus taxed in New York City?",
        a: `City residents add 4.25% for about ${pct(NYC_FLAT_TOTAL)} in total, so a $5,000 NYC bonus leaves about ${usd0(nyc5k.net)}, or ${usd0(ny5k.net - nyc5k.net)} less than the same bonus outside the city. Set the calculator to New York City resident to see your own figure, including the combined-wage method.`,
      },
      {
        q: "Is the New York bonus tax rate really 11.7%?",
        a: "That is the flat withholding rate, not your tax rate. Your bonus is added to your other income on Form IT-201 and taxed at your normal New York rates. When 11.70% is more than you owe on that income, the extra comes back as a refund or a smaller balance due.",
      },
      {
        q: "Do I pay NYC tax on a bonus if I only work in the city?",
        a: "No. New York City income tax applies to city residents, so a commuter's bonus has no NYC line. Nonresidents who work in New York State still have New York State tax withheld, which is why the state 11.70% applies to the bonus even when you live elsewhere.",
      },
      {
        q: "Does Paid Family Leave come out of a New York bonus?",
        a: `Yes, at 0.432% until you reach the ${usd(NY_PFL_MAX)} annual maximum. On a ${usd0(EXAMPLE_SALARY)} salary only ${usd(pflRoom)} of room is left, so a $25,000 bonus pays ${usd(pflRoom)} rather than ${usd(25000 * NY_PFL_RATE)}. The calculator applies that limit automatically.`,
      },
    ],
    extras: [
      {
        kicker: "OUTSIDE NYC VS NYC",
        heading: "New York Bonus Tax Calculator Results: Upstate and NYC Side by Side",
        placement: "afterExamples",
        intro: `Separate-check withholding on a ${usd0(EXAMPLE_SALARY)} salary, single filer. The city's 4.25% is the only difference between the two take-home columns.`,
        table: {
          caption: "Includes 22% federal, 11.70% New York State, Social Security, Medicare and Paid Family Leave up to the annual maximum.",
          head: ["Bonus", "Take-home outside NYC", "Take-home in NYC", "Extra NYC withholding"],
          rows: [1000, 2500, 5000, 10000, 25000].map(bonus => [usd0(bonus), usd(nyFlat(bonus).net), usd(nycFlat(bonus).net), usd(bonus * NYC_BONUS_RATE)]),
        },
      },
      {
        kicker: "READING THE STUB",
        heading: "How to Read the Lines on a New York Bonus Pay Stub",
        placement: "afterExamples",
        intro: `Here is what a flat-method $10,000 bonus looks like for a New York City resident earning ${usd0(EXAMPLE_SALARY)}. If your lines do not match these percentages, your employer likely used the combined-wage method.`,
        table: {
          caption: "Your stub may label these lines differently, such as NY SIT, NYC W/H or NY PFL.",
          head: ["Pay stub line", "Amount", "How it is figured"],
          rows: [
            ["Federal income tax", usd(nyc10k.federal), "22% of the bonus"],
            ["Social Security", usd(nyc10k.socialSecurity), "6.2% below the wage base"],
            ["Medicare", usd(nyc10k.medicare), "1.45%"],
            ["New York State tax", usd(10000 * NY_BONUS_RATE), "11.70% of the bonus"],
            ["New York City tax", usd(10000 * NYC_BONUS_RATE), "4.25%, residents only"],
            ["Paid Family Leave", usd(nyc10k.statePremium), "0.432%, up to the annual maximum"],
            ["Bonus take-home", usd(nyc10k.net), "What reaches your account"],
          ],
        },
      },
    ],
  },
  dependents: {
    formName: "IT-2104",
    unit: "allowances",
    perDependent: 1000,
    personalLabel: "Other IT-2104 allowances (credits, itemizing)",
    defaultPersonal: 0,
    examplePersonal: 0,
    exampleNote: ", outside New York City, one IT-2104 allowance per child and none for the couple, because New York does not allow them",
    personalStep: "Enter any IT-2104 allowances beyond your dependents, such as worksheet lines for credits or itemizing; the calculator adds one per dependent.",
    calcNote: "Each IT-2104 dependent allowance removes $1,000 from wages before New York tax is figured, and from NYC wages for city residents. The calculator applies the same count to both lines.",
    headline: `Each dependent on Form IT-2104 removes $1,000 of wages from New York withholding, worth about ${usd(nyAllowanceCheck)} per bi-weekly check at ${usd0(EXAMPLE_SALARY)} married, or ${usd(nycAllowanceCheck)} for New York City residents.`,
    stateRule: [
      "New York starts counting at your dependents. The IT-2104 instructions say you may not claim a withholding allowance for yourself or your spouse, and the withholding tables already subtract a deduction before any allowances are counted. Line 6 of the worksheet is the number of dependents you will claim on your state return.",
      `An allowance removes $1,000 of wages, so its value depends on your bracket. At ${usd0(EXAMPLE_SALARY)} married it lowers New York withholding by ${usd(nyAllowanceCheck)} per bi-weekly check, which is small next to the ${usd(2200 / 26)} federal credit for the same child. Almost all of the paycheck gain from a child comes from the W-4.`,
      "Form IT-2104 has two allowance lines. Line 1 covers New York State and Yonkers, and line 2 covers New York City. Dependents go on both, but the credit lines on the worksheet only reach line 1, so a city resident often ends up with different numbers on the two lines.",
    ],
    updateNote: "In New York, a federal W-4 does not carry over. If you turn in a W-4 and no IT-2104, your employer may use zero allowances. The 2026 instructions also ask anyone who used the worksheet or charts on an earlier form to complete a new 2026 IT-2104, so a new child is a good moment to redo it.",
    sources: [
      { label: "Form IT-2104 instructions (2026)", url: "https://www.tax.ny.gov/pdf/current_forms/it/it2104i.pdf" },
      { label: "NYS-50-T-NYS (1/26), deduction and exemption tables", url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nys.pdf" },
      { label: "NYS-50-T-NYC (1/26), New York City withholding tables", url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nyc.pdf" },
      { label: "New York Empire State Child Credit", url: "https://www.tax.ny.gov/pit/credits/empire_state_child_credit.htm" },
    ],
    faqs: [
      {
        q: "How many allowances should I claim on Form IT-2104 with two kids?",
        a: "Start with 2 on worksheet line 6, one per dependent. If you expect the Empire State child credit, line 12 adds 3 more, for 5 on line 1. City residents use Part 4 for line 2, which includes the dependents but not those credit lines, plus 2 on line 1 for the city school tax credit.",
      },
      {
        q: "Why can't I claim an allowance for myself on the New York IT-2104?",
        a: "The IT-2104 instructions rule it out for you and your spouse, and a single person with one job and no dependents enters 0 on the form. New York's withholding tables already subtract a deduction before allowances are counted. California and Illinois do it differently, with an allowance for you on their forms.",
      },
      {
        q: "What happens if I don't file an IT-2104 in New York?",
        a: "If you give your employer a 2020-or-later federal W-4 and no IT-2104, the employer may use zero allowances. Your dependents then do nothing for New York withholding until the form is on file. Any extra withheld comes back when you file, but your checks stay smaller until then.",
      },
      {
        q: "Does the Empire State child credit change my New York paycheck?",
        a: "Only through the allowances you choose to claim for it. The credit itself is refundable and is claimed on Form IT-213 with your return, so the money arrives at filing. Entering 3 on worksheet line 12 simply lowers your withholding during the year in anticipation of that credit.",
      },
      {
        q: "Do NYC parents enter different numbers on IT-2104 lines 1 and 2?",
        a: "Often, yes. Line 2 comes from Part 4 of the worksheet, which copies your dependents and a few adjustments but leaves out the credits on lines 7 to 14. A city parent can therefore have a higher number for New York State than for New York City.",
      },
    ],
    extras: [
      {
        kicker: "UPSTATE VS NEW YORK CITY",
        heading: "What Each Child Adds Outside and Inside New York City",
        placement: "afterExamples",
        intro: `${usd0(EXAMPLE_SALARY)} salary, married filing jointly, bi-weekly pay, W-4 Step 3 credit plus one IT-2104 allowance per child. City residents have a higher tax line and gain more from each allowance, because a child lowers both taxes.`,
        table: {
          caption: "Take-home includes federal withholding, FICA and Paid Family Leave. The NYC tax column combines New York State and New York City tax.",
          head: ["Children", "NY tax outside NYC", "Take-home outside NYC", "NY + NYC tax", "Take-home in NYC"],
          rows: [0, 1, 2, 3, 4].map(nyKidsRow),
        },
      },
      {
        kicker: "THE IT-2104 WORKSHEET",
        heading: "The IT-2104 Worksheet Lines Parents Usually Miss",
        placement: "afterExamples",
        intro: `Dependents are only line 6. Several credits for families add allowances too. At ${usd0(EXAMPLE_SALARY)} married, moving a parent of two from 2 allowances to 5 for the Empire State child credit lowers New York withholding by another ${usd(nyCreditAllowancesGain)} per check.`,
        table: {
          caption: "From the 2026 IT-2104 worksheet. Claim a line only if you expect to take that credit on your return.",
          head: ["Worksheet line", "Enter", "Reaches line 2 (NYC)?"],
          rows: [
            ["Line 6: dependents on your state return", "1 each", "Yes"],
            ["Line 10: child and dependent care credit", "3", "No"],
            ["Line 11: earned income credit", "3", "No"],
            ["Line 12: Empire State child credit", "3", "No"],
            ["Line 13: NYC school tax credit (city residents)", "2", "No"],
            ["Line 15: head of household with one job", "2", "Yes"],
          ],
        },
        paragraphs: [
          "For 2026 the Empire State child credit is $1,000 per qualifying child under 4 and $500 per child from 4 through 16. It shrinks by $16.50 for every $1,000 of federal adjusted gross income above $110,000 for married couples filing jointly, $75,000 for single filers and heads of household, or $55,000 for married filing separately. You claim it on Form IT-213 at filing time, not through payroll.",
        ],
      },
    ],
  },
  childSupport: {
    statute: "CPLR 5241 and 5242 (income execution and deduction orders)",
    guidelineStatute: "Domestic Relations Law 240(1-b)",
    fee: null,
    description:
      "New York paycheck calculator with child support: estimate 2026 take-home pay after support withholding, New York's 50–65% limits, PFL and optional NYC tax.",
    limitName: "New York",
    limitParagraph:
      "CPLR 5241(g) writes the limits into New York law. Withholding cannot exceed 50% of disposable earnings if you currently support another spouse or dependent child, or 60% if you do not, rising to 55% and 65% when arrears go back more than twelve weeks.",
    disposableCaption: "CPLR 5241(g) defines disposable earnings as earnings left after amounts required by law to be withheld.",
    localDisposableRow: ["New York City income tax", "Yes, if a resident", "Required by law"],
    headline: "New York sets support as a fixed percentage of combined parental income, then your employer withholds it under CPLR 5241 up to a limit of 50% to 65% of disposable earnings.",
    guideline: [
      `The Child Support Standards Act uses a percentage of combined parental income: 17% for one child, 25% for two, 29% for three, 31% for four, and at least 35% for five or more. Since March 1, 2026 the percentages apply to the first ${usd0(NY_CSSA_INCOME_CAP)} of combined income, and courts may also apply them above that amount. Each parent pays a share in proportion to their income.`,
      `New York's income measure is unusual. It starts from gross income and subtracts FICA taxes and any New York City or Yonkers income tax actually paid, but not federal or New York State income tax, so it runs higher than take-home pay. Low earners are protected by a self-support reserve of ${usd0(NY_SELF_SUPPORT_RESERVE)} and a poverty level of ${usd0(NY_POVERTY_LEVEL)} in 2026. This calculator starts from the amount in your order rather than setting one.`,
    ],
    withholding: [
      "An order usually reaches your employer as an income execution under CPLR 5241 or an income deduction order under CPLR 5242. Your employer must begin deductions no later than the first pay period that occurs 14 days after service, and must send each payment to the state disbursement unit within 7 business days of your payday.",
    ],
    agency: "New York State Division of Child Support Services",
    sources: [
      { label: "CPLR 5241 (income execution for support)", url: "https://www.nysenate.gov/legislation/laws/CVP/5241" },
      { label: "CPLR 5242 (income deduction order)", url: "https://www.nysenate.gov/legislation/laws/CVP/5242" },
      { label: "New York Domestic Relations Law 240 (Child Support Standards Act)", url: "https://www.nysenate.gov/legislation/laws/DOM/240" },
      { label: "New York Social Services Law 111-i (income cap)", url: "https://www.nysenate.gov/legislation/laws/SOS/111-I" },
      { label: "New York State Child Support Standards chart (March 2026)", url: "https://childsupport.ny.gov/pdfs/CSSA.pdf" },
      { label: "NYC Human Resources Administration child support calculator", url: "https://www.nyc.gov/site/hra/help/child-support-calculator.page" },
    ],
    faqs: [
      {
        q: "How much can be taken from a New York paycheck for child support?",
        a: "Under CPLR 5241(g), up to 50% of disposable earnings if you support another spouse or dependent child, or 60% if you do not. Those limits rise to 55% and 65% when arrears are more than twelve weeks old. Disposable earnings are what remain after amounts required by law.",
      },
      {
        q: "How is child support calculated in New York?",
        a: `With the Child Support Standards Act: 17% of combined parental income for one child, 25% for two, 29% for three, 31% for four and at least 35% for five or more, split by each parent's share of income. In the example above, a parent earning ${usd0(PAYOR_GROSS)} pays about ${usd0(cssaOne.payorMonthly)} a month for one child.`,
      },
      {
        q: "Why does New York child support use income before federal and state tax?",
        a: "The statute's deduction list covers FICA and New York City or Yonkers income tax actually paid, along with items such as support for other children, and leaves federal and New York State income tax out. So a guideline amount based on gross pay can feel high next to your take-home pay.",
      },
      {
        q: "What is the New York child support income cap in 2026?",
        a: `${usd0(NY_CSSA_INCOME_CAP)} of combined parental income, effective March 1, 2026. The cap is indexed every two years under Social Services Law 111-i. Above it, a court may apply the same percentages or use other statutory factors, so high-income orders can exceed the capped figure.`,
      },
      {
        q: "Are bonuses and commissions subject to New York child support withholding?",
        a: "Yes. CPLR 5241 defines income to include wages, salaries, commissions and bonuses, as well as lump sum payments. The same percentage limits on disposable earnings apply when the payment is compensation for personal services, so a bonus check can have support taken from it too.",
      },
    ],
    extras: [
      {
        kicker: "THE PERCENTAGES IN ONE EXAMPLE",
        heading: "New York Child Support Percentages on a $75,000 Income",
        placement: "afterRule",
        intro: `Suppose you earn ${usd0(PAYOR_GROSS)} and the other parent earns ${usd0(OTHER_GROSS)}, both outside New York City. After FICA, your incomes are ${usd0(cssaOne.payorIncome)} and ${usd0(cssaOne.otherIncome)}, so combined parental income is ${usd0(cssaOne.combined)} and your share is ${pct(cssaOne.payorShare, 0)}.`,
        table: {
          caption: "Basic support before child care, health insurance and other add-ons or deviations. A court order sets the real figure.",
          head: ["Children", "Percentage", "Combined obligation / year", "Your share / month", "Your share / bi-weekly"],
          rows: [1, 2, 3, 4, 5].map(children => {
            const row = newYorkCssaBasicSupport({ payorGross: PAYOR_GROSS, otherGross: OTHER_GROSS, children });
            return [String(children) + (children === 5 ? "+" : ""), pct(NY_CSSA_PERCENT[children], 0), usd0(row.combinedObligation), usd0(row.payorMonthly), usd(row.payorAnnual / 26)];
          }),
        },
        note: `If both parents lived in New York City, city income tax would also come off income. Using this calculator's withholding estimate for that tax, one child's share would fall from ${usd0(cssaOne.payorMonthly)} to about ${usd0(cssaOneNyc.payorMonthly)} a month.`,
      },
      {
        kicker: "TIMING AND BONUSES",
        heading: "When New York Withholding Starts and What It Covers",
        placement: "afterExamples",
        bullets: [
          "Start date: no later than the first pay period that occurs 14 days after the employer is served.",
          "Payment: within 7 business days of your payday, sent to the state disbursement unit.",
          "Covered pay: CPLR 5241 counts wages, salaries, commissions, bonuses and lump sum payments as income.",
          "Limits: the percentage caps apply to compensation for personal services, measured on disposable earnings after required deductions.",
        ],
      },
    ],
  },
};
