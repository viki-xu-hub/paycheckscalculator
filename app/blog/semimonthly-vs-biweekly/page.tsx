import { BlogArticle, Callout, DataTable, Formula, blogMetadata, type Faq } from "../../components/BlogArticle";
import {
  biweeklyCalendar2026,
  extraPaydayYears,
  semiHourly,
  semiVsBi60,
  semiVsBiCa60,
  semiVsBiDeductions,
  semiVsBiMonthly,
  semiVsBiRows,
  semimonthlyCalendar2026,
  usd0,
  usd2,
} from "../../lib/blogPosts";

const SLUG = "semimonthly-vs-biweekly";
export const metadata = blogMetadata(SLUG);

const row60 = semiVsBiRows.find(r => r.salary === 60000)!;
const jan2 = biweeklyCalendar2026[0];
const jan9 = biweeklyCalendar2026[1];

const payCell = (c: { paidWeekday: string; paid: string; shifted: boolean; nominal: string; nominalWeekday: string }) =>
  c.shifted ? `${c.paidWeekday}, ${c.paid} (${c.nominal} is ${c.nominalWeekday})` : `${c.paidWeekday}, ${c.paid}`;

const faqs: Faq[] = [
  {
    q: "What is the difference between semimonthly and biweekly pay?",
    a: "Semimonthly pay arrives twice a month on two fixed dates, such as the 15th and the last day, for 24 paychecks a year. Biweekly pay arrives every other week on the same weekday, for 26 paychecks a year. Annual pay is identical; each semimonthly check is larger because the same salary is split into fewer pieces.",
  },
  {
    q: "Is semimonthly or biweekly better for employees?",
    a: "Neither pays more over a full year. Semimonthly suits people whose bills fall on fixed calendar dates, because every month has exactly two paychecks. Biweekly suits people who want a predictable weekday payday, work hourly or overtime, or want the two three-paycheck months as a savings window.",
  },
  {
    q: "Does biweekly pay more than semimonthly?",
    a: "No. A $60,000 salary is $60,000 on either schedule. Biweekly gives you 26 checks of $2,307.69 gross; semimonthly gives you 24 checks of $2,500. The biweekly check is smaller by 8.3%, and the extra checks make the annual total the same.",
  },
  {
    q: "Is semimonthly every 15 days?",
    a: "Roughly, but not exactly. Semimonthly paydays are tied to dates, not a day count, so the gap between checks ranges from 13 to 16 days depending on the month. Biweekly is always exactly 14 days apart.",
  },
  {
    q: "How much is $60,000 a year biweekly?",
    a: "Divide $60,000 by 26: $2,307.69 gross per biweekly check. In Texas, a single filer with a standard W-4 takes home about $1,938.08 of that after federal income tax, Social Security and Medicare. In California the net is about $1,832.24 after state income tax and SDI.",
  },
  {
    q: "How much is $60,000 a year semimonthly?",
    a: "Divide $60,000 by 24: $2,500 gross per semimonthly check. In Texas the net is about $2,099.58; in California it is about $1,984.93 after state income tax and SDI. The annual take-home is identical to the biweekly schedule: $50,390 in Texas and $47,638.22 in California.",
  },
  {
    q: "Is more tax taken out of a semimonthly paycheck?",
    a: "Each semimonthly check withholds more dollars because the check is bigger, but the annual total is the same. The IRS percentage method in Publication 15-T annualizes each paycheck by its pay-period count, so 24 larger checks and 26 smaller ones produce the same yearly federal income tax, Social Security and Medicare.",
  },
  {
    q: "Why do I get 26 biweekly paychecks but only 24 semimonthly ones?",
    a: "A year has 52 weeks, so a 14-day cycle produces 26 checks. Semimonthly pay is tied to the calendar, with exactly two dates per month, so it produces 24. The two extra biweekly checks are why each one is smaller.",
  },
  {
    q: "Do you get extra money in a three-paycheck month?",
    a: "For a salaried employee, no. The annual salary is fixed; a three-paycheck month simply means the same annual pay arrives on a different schedule. For an hourly employee, a third check usually means a third set of hours worked, so it is extra pay for extra work, not a bonus.",
  },
  {
    q: "What is a 27-paycheck year?",
    a: "Every 11 years or so, a biweekly schedule fits a 27th payday into the calendar year. For the Friday January 2, 2026 cohort that next happens in 2027; for the January 9 cohort it happens in 2032. Salaried employees are often paid the same amount per check that year, so W-2 wages run higher than the stated salary. Ask payroll whether the extra check is a real extra payment or an artifact of the pay-date calendar.",
  },
  {
    q: "How is overtime handled on a semimonthly schedule?",
    a: "Overtime is still calculated per workweek under the FLSA, not per pay period. Because a semimonthly period does not line up with workweeks, payroll often pays overtime from a week that straddles two periods on the later check, which is why hourly workers usually prefer biweekly pay.",
  },
  {
    q: "How do I convert a semimonthly paycheck to an annual salary?",
    a: "Multiply the gross semimonthly amount by 24. A $2,500 semimonthly gross equals $60,000 a year. For biweekly, multiply by 26 instead; using the wrong multiplier misstates annual pay by about 8%.",
  },
];

export default function Page() {
  return (
    <BlogArticle
      slug={SLUG}
      eyebrow="PAY FREQUENCY · 24 VS 26 CHECKS"
      quickAnswer={
        <p>
          <strong>Semimonthly vs biweekly</strong> comes down to the count: semimonthly pays <strong>24</strong> times a
          year on two fixed dates each month, while biweekly pays <strong>26</strong> times a year, every other week. On a
          $60,000 salary a semimonthly check is {usd2(semiVsBi60.semi.gross)} gross and a biweekly check is{" "}
          {usd2(semiVsBi60.bi.gross)} gross. Both add up to the same {usd2(60000)} and the same annual take-home pay — the
          semimonthly check is just {usd2(semiVsBi60.netGap)} larger, and you get two fewer of them.
        </p>
      }
      takeaways={[
        "Semimonthly = 24 checks on fixed dates; biweekly = 26 checks every 14 days.",
        "Annual gross, annual tax and annual net are identical; only the per-check size changes.",
        "At $60,000 the semimonthly check is $2,500 gross and the biweekly check is $2,307.69 — an 8.3% gap.",
        `Biweekly workers get two three-paycheck months in 2026 (${jan2.threeCheckMonths.join(" and ")} for the January 2 cohort, ${jan9.threeCheckMonths.join(" and ")} for January 9).`,
        "Fixed-dollar benefit deductions are charged 24 or 26 times, so annual take-home can differ slightly.",
        "Hourly staff are usually paid biweekly because overtime is figured per workweek.",
      ]}
      toc={[
        { id: "difference", label: "Semimonthly vs biweekly at a glance" },
        { id: "paycheck-size", label: "The 8.3% check-size gap" },
        { id: "sixty-thousand", label: "$60,000 worked example" },
        { id: "semimonthly-calendar", label: "2026 semimonthly pay calendar" },
        { id: "biweekly-calendar", label: "2026 biweekly pay calendar" },
        { id: "withholding", label: "How withholding changes" },
        { id: "overtime", label: "Hourly pay and overtime" },
        { id: "budgeting", label: "Budgeting on each schedule" },
        { id: "convert", label: "Converting between the two" },
        { id: "choose", label: "Which schedule is better?" },
        { id: "faq", label: "FAQ" },
      ]}
      faqs={faqs}
      sources={[
        { label: "IRS Publication 15-T, Federal Income Tax Withholding Methods (pay periods per year)", url: "https://www.irs.gov/publications/p15t" },
        { label: "29 CFR 778.104, Each workweek stands alone", url: "https://www.ecfr.gov/current/title-29/subtitle-B/chapter-V/subchapter-B/part-778/subpart-B/section-778.104" },
        { label: "U.S. Department of Labor, State Payday Requirements", url: "https://www.dol.gov/agencies/whd/state/payday" },
        { label: "U.S. Department of Labor, Overtime Pay", url: "https://www.dol.gov/agencies/whd/overtime" },
        { label: "Social Security Administration, 2026 contribution and benefit base", url: "https://www.ssa.gov/oact/cola/cbb.html" },
      ]}
      related={[
        { href: "/semimonthly-paycheck-calculator", title: "Semimonthly Paycheck Calculator", blurb: "Take-home on 24 checks a year" },
        { href: "/biweekly-paycheck-calculator", title: "Biweekly Paycheck Calculator", blurb: "Take-home on 26 checks a year" },
        { href: "/biweekly-pay", title: "Biweekly Pay Chart 2026–27", blurb: "Every biweekly pay date and three-check month" },
      ]}
    >
      <h2 id="difference">Semimonthly vs Biweekly Pay at a Glance</h2>
      <p>
        The two words sound alike and both describe &quot;twice-ish a month,&quot; which is why they get confused on job
        offers and pay stubs. The difference is what the schedule is anchored to. <strong>Semimonthly</strong> is anchored
        to the calendar: you are paid on two set dates every month, commonly the 15th and the last day, or the 1st and the
        15th. <strong>Biweekly</strong> is anchored to the week: you are paid every second Friday (or whichever weekday
        your employer uses), regardless of the date.
      </p>
      <DataTable
        caption="Core differences between the two schedules."
        head={["", "Semimonthly", "Biweekly"]}
        rows={[
          ["Paychecks per year", "24", "26 (27 in some years)"],
          ["Paychecks per month", "Always 2", "2, or 3 in two months a year"],
          ["Payday", "Fixed dates, e.g. 15th and last day", "Same weekday every 14 days"],
          ["Days between checks", "13 to 16", "Always 14"],
          ["Hours per check (full-time hourly)", "Varies, about 80 to 96", "Always 80"],
          ["Monthly income math", "Check × 2", "Check × 26 ÷ 12"],
          ["Three-paycheck months in 2026", "None", `${jan2.threeCheckMonths.join(" and ")} (Jan 2 cohort) or ${jan9.threeCheckMonths.join(" and ")} (Jan 9 cohort)`],
        ]}
      />
      <p>
        If you remember one thing, make it the count. Twenty-four versus twenty-six drives every other difference in the
        table, from check size to how you convert pay into a monthly budget. The annual salary does not change when the
        schedule does.
      </p>

      <h2 id="paycheck-size">Same Salary, Different Check: The 8.3% Gap</h2>
      <p>
        A salary is divided by the number of pay periods, so a semimonthly check is always bigger than a biweekly one at
        the same salary, by a factor of 26 ÷ 24, or about 8.3%. Withholding scales the same way. The IRS percentage method
        in Publication 15-T annualizes each paycheck using its own pay-period count, which means the yearly federal income
        tax, Social Security and Medicare come out the same on either schedule.
      </p>
      <Formula>
        Semimonthly check = annual salary ÷ 24
        <br />
        Biweekly check = annual salary ÷ 26
        <br />
        Semimonthly check ÷ biweekly check = 26 ÷ 24 = 1.0833
      </Formula>
      <DataTable
        caption="Single filer, Texas (no state income tax), 2026 W-4 with no adjustments. Figures from our payroll engine."
        head={["Salary", "Semimonthly gross", "Semimonthly take-home", "Biweekly gross", "Biweekly take-home", "Annual take-home (both)"]}
        rows={semiVsBiRows.map(r => [
          usd2(r.salary),
          usd2(r.semimonthly.gross),
          usd2(r.semimonthly.net),
          usd2(r.biweekly.gross),
          usd2(r.biweekly.net),
          usd2(r.biweekly.netAnnual),
        ])}
      />
      <p>
        So the bigger semimonthly check is not a raise, and the smaller biweekly check is not a pay cut. On a $60,000
        salary, 24 × {usd2(row60.semimonthly.net)} and 26 × {usd2(row60.biweekly.net)} both land at{" "}
        {usd2(row60.biweekly.netAnnual)} of take-home pay, within a few cents of rounding. If you change jobs and the new
        check looks smaller, check the pay frequency before you assume something is wrong.
      </p>
      <Callout title="The job-offer trap">
        <p>
          A $2,500 semimonthly offer and a $2,307.69 biweekly offer are the same $60,000 salary. Multiply by 24 or 26
          before you compare two offers, and never compare one biweekly check with one semimonthly check directly. If a
          recruiter quotes a per-check number, ask for the annual figure and the pay frequency in writing.
        </p>
      </Callout>

      <h2 id="sixty-thousand">$60,000 a Year: Semimonthly vs Biweekly, Line by Line</h2>
      <p>
        Here is the same salary run through the 2026 federal method, line by line. The example is a single filer with the
        standard W-4, no pre-tax deductions, and no state income tax (Texas). The annual column is identical on both
        schedules; only the per-check split changes.
      </p>
      <DataTable
        caption="$60,000 salary, single filer, standard W-4, Texas, 2026."
        head={["Line", "Semimonthly (24 checks)", "Biweekly (26 checks)", "Annual total (both)"]}
        rows={[
          ["Gross pay", usd2(semiVsBi60.semi.gross), usd2(semiVsBi60.bi.gross), usd2(60000)],
          ["Federal income tax", usd2(semiVsBi60.semi.federal), usd2(semiVsBi60.bi.federal), usd2(semiVsBi60.semi.federalAnnual)],
          ["Social Security (6.2%)", usd2(semiVsBi60.semi.socialSecurity), usd2(semiVsBi60.bi.socialSecurity), usd2(semiVsBi60.semi.socialSecurityAnnual)],
          ["Medicare (1.45%)", usd2(semiVsBi60.semi.medicare), usd2(semiVsBi60.bi.medicare), usd2(semiVsBi60.semi.medicareAnnual)],
          ["State income tax (Texas)", usd2(0), usd2(0), usd2(0)],
          ["Take-home pay", usd2(semiVsBi60.semi.net), usd2(semiVsBi60.bi.net), usd2(semiVsBi60.semi.netAnnual)],
        ]}
      />
      <p>
        The semimonthly check is {usd2(semiVsBi60.grossGap)} larger in gross and {usd2(semiVsBi60.netGap)} larger in
        take-home. Multiply the take-home by the number of checks and the difference disappears: 24 ×{" "}
        {usd2(semiVsBi60.semi.net)} = {usd2(semiVsBi60.semi.netAnnual)}, and 26 × {usd2(semiVsBi60.bi.net)} ={" "}
        {usd2(semiVsBi60.bi.netAnnual)}. That is the whole comparison in one line.
      </p>
      <p>
        In a state with income tax the per-check numbers change, but the annual result still matches. At $60,000 in
        California, for example, state income tax is about {usd2(semiVsBiCa60.semi.stateAnnual - 780)} a year and SDI is{" "}
        {usd2(780)} (1.3% of wages), so take-home is {usd2(semiVsBiCa60.semi.netAnnual)}. The semimonthly check is{" "}
        {usd2(semiVsBiCa60.semi.net)} and the biweekly check is {usd2(semiVsBiCa60.bi.net)}; both paths reach the same
        annual total.
      </p>

      <h2 id="semimonthly-calendar">2026 Semimonthly Pay Calendar: 24 Fixed Dates</h2>
      <p>
        Every month has exactly two semimonthly paydays. The most common anchor is the 15th and the last day of the month;
        some employers use the 1st and the 15th instead. When a payday lands on a Saturday or Sunday, most employers pay on
        the preceding business day, so the deposit date shifts by a day or two while the count stays fixed at 24.
      </p>
      <DataTable
        caption="2026 semimonthly pay dates on the 15th / last-day anchor. Dates in parentheses are the nominal date when the weekend moves the deposit."
        head={["Month", "15th payday", "Last-day payday"]}
        rows={semimonthlyCalendar2026.map(m => [m.month, payCell(m.fifteenth), payCell(m.last)])}
      />
      <p>
        The 1st/15th variant shifts every date by about two weeks and still produces 24 checks, so the budgeting math does
        not change. There is no 25th semimonthly check and no &quot;extra&quot; semimonthly month: 12 months × 2 dates =
        24, every year. If your payroll calendar shows 25 semimonthly deposits, one of them is usually a correction, a
        bonus, or a pay date that moved across a year boundary.
      </p>

      <h2 id="biweekly-calendar">2026 Biweekly Pay Calendar: 26 Fridays, Two Cohorts</h2>
      <p>
        A biweekly schedule is a 14-day cycle, so the dates depend on the first payday of the year. There are two common
        2026 cohorts: employers whose first Friday payday is January 2, and employers whose first payday is January 9.
        Both produce 26 checks; the dates are exactly one week apart.
      </p>
      <DataTable
        caption="All 26 biweekly Friday paydays in 2026 for the two common cohorts."
        head={["Check", "January 2 cohort", "January 9 cohort"]}
        rows={jan2.days.map((day, i) => [String(i + 1), `${day.weekday}, ${day.label}`, `${jan9.days[i].weekday}, ${jan9.days[i].label}`])}
      />
      <p>
        Ten months get two biweekly paydays and two months get a third. For the January 2 cohort the three-paycheck months
        are <strong>{jan2.threeCheckMonths.join(" and ")}</strong>; for the January 9 cohort they are{" "}
        <strong>{jan9.threeCheckMonths.join(" and ")}</strong>. The third check is not extra salary for a salaried
        employee — it is the same annual pay arriving on a calendar quirk. For an hourly employee it usually is extra pay,
        because the third check covers a third set of hours.
      </p>
      <p>
        Every 11 years or so the calendar fits a <strong>27th biweekly paycheck</strong> into the year. For the January 2
        cohort that next happens in {extraPaydayYears.biJan2.join(" and ")}; for the January 9 cohort, in{" "}
        {extraPaydayYears.biJan9.join(" and ")}. Salaried employees are often paid the same amount per check that year, so
        W-2 wages run higher than the stated salary. Our <a href="/biweekly-pay">2026–27 biweekly pay chart</a> lists every
        pay date and the three-check months for both cohorts.
      </p>

      <h2 id="withholding">How Semimonthly vs Biweekly Pay Affects Withholding</h2>
      <p>
        Federal withholding is a pay-period calculation, not an annual one. The IRS percentage method in Publication 15-T
        takes the wages for one pay period, annualizes them by the number of periods (24 or 26), applies the brackets, and
        divides the result back by the same number. That is why the per-check amounts differ but the annual total does not.
      </p>
      <ul>
        <li>
          <strong>Federal income tax:</strong> at $60,000 single, {usd0(semiVsBi60.semi.federalAnnual)} a year either way,
          or {usd2(semiVsBi60.semi.federal)} per semimonthly check and {usd2(semiVsBi60.bi.federal)} per biweekly check.
        </li>
        <li>
          <strong>Social Security:</strong> 6.2% of each dollar up to the 2026 wage base of $184,500. At $60,000 it is{" "}
          {usd0(semiVsBi60.semi.socialSecurityAnnual)} a year, split across 24 or 26 checks. High earners can see Social
          Security stop on the last check of the year once the wage base is reached.
        </li>
        <li>
          <strong>Medicare:</strong> 1.45% of every dollar, plus the 0.9% Additional Medicare tax above $200,000 for single
          filers. At $60,000 it is {usd0(semiVsBi60.semi.medicareAnnual)} a year either way.
        </li>
        <li>
          <strong>State income tax:</strong> most states annualize the same way, but the state tables have their own
          brackets, exemptions and local add-ons. New York City residents add city tax; California adds SDI. The annual
          total still matches across frequencies, but the per-check split can differ by a few dollars from the federal
          proportional split.
        </li>
      </ul>
      <p>
        The number that does <em>not</em> stay the same is a fixed-dollar deduction charged once per paycheck. Health
        insurance is the common example: a {usd0(semiVsBiDeductions.premium)} per-check premium costs{" "}
        {usd0(semiVsBiDeductions.premiumSemiAnnual)} a year on 24 checks but {usd0(semiVsBiDeductions.premiumBiAnnual)} on
        26 checks, a {usd0(semiVsBiDeductions.premiumGap)} difference. A fixed {usd0(semiVsBiDeductions.k401)} 401(k)
        deferral has the same issue: {usd0(semiVsBiDeductions.k401SemiAnnual)} versus{" "}
        {usd0(semiVsBiDeductions.k401BiAnnual)}. A percentage-based 401(k) contribution does not have this problem,
        because 5% of gross is 5% of gross on either schedule.
      </p>
      <DataTable
        caption="Per-check deductions are the one place the annual take-home can really diverge."
        head={["Deduction", "Semimonthly (24)", "Biweekly (26)", "Annual difference"]}
        rows={[
          [`${usd0(semiVsBiDeductions.premium)} health premium per check`, usd0(semiVsBiDeductions.premiumSemiAnnual), usd0(semiVsBiDeductions.premiumBiAnnual), `+${usd0(semiVsBiDeductions.premiumGap)} on biweekly`],
          [`${usd0(semiVsBiDeductions.k401)} 401(k) per check`, usd0(semiVsBiDeductions.k401SemiAnnual), usd0(semiVsBiDeductions.k401BiAnnual), `+${usd0(semiVsBiDeductions.k401Gap)} on biweekly`],
          ["5% 401(k) contribution", "Same annual total", "Same annual total", "None"],
        ]}
      />
      <p>
        Withholding is a prepayment, not a final tax bill. If your pay frequency changes mid-year, or if you switch from
        semimonthly to biweekly, check the year-to-date withholding on your stub and adjust your W-4 if the new per-check
        amount undershoots. The IRS withholding estimator and our{" "}
        <a href="/paycheck-calculator-with-dependents">paycheck calculator with dependents</a> can help you compare.
      </p>

      <h2 id="overtime">Semimonthly vs Biweekly for Hourly Pay and Overtime</h2>
      <p>
        Under the Fair Labor Standards Act each workweek stands alone: overtime is owed for hours over 40 in a fixed
        seven-day week, and you cannot average two weeks together. A biweekly period is exactly two workweeks, so payroll
        can total hours and overtime cleanly. A semimonthly period is not. It might hold 10, 11 or 12 workdays, and a
        workweek can start in one period and end in the next.
      </p>
      <Formula>
        Full-time hourly, biweekly: rate × 80 hours, every check
        <br />
        Full-time hourly, semimonthly: rate × 80 to 96 hours, depending on workdays in the period
        <br />
        Overtime: rate × 1.5 for hours over 40 in each workweek
      </Formula>
      <p>
        At {usd2(semiHourly.rate)} an hour and 40 hours a week, a biweekly check is always {usd2(semiHourly.biweeklyGross)}{" "}
        gross. On a semimonthly schedule the same worker averages {semiHourly.avgHours} hours and{" "}
        {usd2(semiHourly.avgGross)} per check, but individual checks swing between roughly {usd2(semiHourly.lowGross)} and{" "}
        {usd2(semiHourly.highGross)}. Overtime from a week that straddles the cutoff is typically paid on the following
        check. That is legal, but it makes checks harder to predict, which is why hourly and non-exempt staff are far more
        often on biweekly or weekly pay. Use the <a href="/overtime-calculator">overtime calculator</a> to work out a week
        with extra hours.
      </p>

      <h2 id="budgeting">Budgeting on a Semimonthly vs Biweekly Schedule</h2>
      <p>
        The monthly cash flow is where the two schedules feel most different. Semimonthly pay gives you the same two
        checks every month, so a monthly budget is simply 2 × the check. Biweekly pay gives you two checks in ten months
        and three in two months, so your monthly income is not 2 × the check — it is 26 ÷ 12 × the check, or 2.1667
        checks.
      </p>
      <DataTable
        caption="$60,000 salary, single filer, Texas. Semimonthly net is 2 × $2,099.58; biweekly uses the January 2 cohort."
        head={["Month", "Semi checks", "Semi net", "Biweekly checks", "Biweekly net"]}
        rows={semiVsBiMonthly.map(m => [
          m.month,
          "2",
          usd2(m.semiNet),
          String(m.biChecks),
          usd2(m.biNet),
        ])}
      />
      <ul>
        <li>
          <strong>Semimonthly:</strong> split fixed bills into a first-half and second-half list. Each check covers the
          same bills every month, and monthly income is simply two checks.
        </li>
        <li>
          <strong>Biweekly:</strong> build the budget on two checks a month and treat each third check as surplus. Two
          extra checks a year (one more in a 27-pay year) can fund an emergency account or an extra loan payment without
          touching the regular budget.
        </li>
        <li>
          <strong>Both:</strong> budget on take-home, not gross, and recheck after open enrollment, since new benefit
          deductions change every check.
        </li>
      </ul>
      <Callout title="Watch the monthly-income trap">
        <p>
          Doubling a biweekly check to get monthly income understates it by about 8.3%. Use check × 26 ÷ 12 instead. The
          full method is in our guide to{" "}
          <a href="/blog/how-to-calculate-gross-monthly-income-from-biweekly-paycheck">gross monthly income from biweekly pay</a>.
        </p>
      </Callout>

      <h2 id="convert">Converting Semimonthly and Biweekly Pay</h2>
      <DataTable
        caption="Multiply gross pay per check by the factor shown."
        head={["To get", "From semimonthly", "From biweekly"]}
        rows={[
          ["Annual", "× 24", "× 26"],
          ["Monthly", "× 2", "× 26 ÷ 12 (2.1667)"],
          ["The other schedule", "× 24 ÷ 26 (0.9231)", "× 26 ÷ 24 (1.0833)"],
          ["Hourly (40 h/week)", "× 24 ÷ 2,080", "÷ 80"],
        ]}
      />
      <p>
        Two examples make the multipliers concrete. A {usd2(2500)} semimonthly check is {usd2(60000)} a year (× 24), and
        the same salary paid biweekly is {usd2(2307.69)} a check (÷ 26). A {usd2(3000)} semimonthly check is{" "}
        {usd2(72000)} a year; a {usd2(3000)} biweekly check is {usd2(78000)}. The same per-check number means different
        annual pay depending on the frequency, which is exactly why the multiplier matters.
      </p>
      <p>
        For a full gross-to-net figure on your own salary, run it through the{" "}
        <a href="/semimonthly-paycheck-calculator">semimonthly paycheck calculator</a> or the{" "}
        <a href="/biweekly-paycheck-calculator">biweekly paycheck calculator</a>. Both apply 2026 federal and state
        withholding to the pay-period count you choose. For the other schedules, see{" "}
        <a href="/blog/how-many-pay-periods-in-a-year">how many pay periods are in a year</a>.
      </p>

      <h2 id="choose">Which Schedule Is Better for You?</h2>
      <p>
        Neither schedule pays more over a year, so the choice is about cash flow and administration, not compensation.
        Here is how to decide which one fits your situation — or how to read the one your employer has already chosen.
      </p>
      <DataTable
        caption="Match the schedule to the way you budget and get paid."
        head={["If you...", "The schedule that fits better", "Why"]}
        rows={[
          ["Pay rent and loans on fixed calendar dates", "Semimonthly", "Two checks every month, on the same dates, so the bills line up"],
          ["Work hourly or earn overtime", "Biweekly", "A biweekly period is exactly two workweeks, so overtime is clean"],
          ["Want a predictable weekday payday", "Biweekly", "Every second Friday is easier to plan around than the 15th and the 30th"],
          ["Want two built-in savings windows a year", "Biweekly", "The third check in a three-paycheck month is a natural savings or debt payment"],
          ["Have a fixed-dollar 401(k) or health premium", "Either, but check the annual cost", "24 vs 26 deductions changes the annual amount by two payments"],
          ["Are choosing between two job offers", "Compare annual pay, not the check", "Multiply by 24 or 26 before comparing"],
        ]}
      />
      <p>
        Employers also weigh cost against convenience. Semimonthly means 24 payroll runs a year instead of 26, two fewer
        rounds of processing fees and approvals, and paydays that line up with monthly benefit premiums and accounting
        closes. Biweekly keeps hourly payroll simple and gives employees a consistent payday. Many companies run both:
        salaried staff on semimonthly, hourly staff on biweekly.
      </p>
      <p>
        State law can limit the choice. Most states set a minimum pay frequency, and several require at least semimonthly
        pay for most workers; a few restrict monthly pay to exempt or executive staff. The Department of Labor keeps a{" "}
        <a href="https://www.dol.gov/agencies/whd/state/payday" target="_blank" rel="noopener noreferrer">state payday table</a>{" "}
        with the current rule for each state.
      </p>
      <p>
        Whichever schedule you are on, semimonthly vs biweekly changes only how your pay is sliced, not how much of it you
        keep. The next time a paycheck looks smaller than expected, check the frequency and the number of checks before you
        assume your salary changed.
      </p>
    </BlogArticle>
  );
}
