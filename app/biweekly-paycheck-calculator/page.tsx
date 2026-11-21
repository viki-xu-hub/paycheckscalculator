import type { Metadata } from "next";
import PaycheckCalculator from "../components/PaycheckCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { SituationHub } from "../components/StateSituationPages";
import { BIWEEKLY_PAGES, FULL_TIME_MEDIAN_WEEKLY, cents, dollars } from "../lib/biweeklyPay";
import {
  CALC_DEFAULT_SALARY,
  CALC_STATE_IMAGE,
  CALC_STATE_IMAGE_SIZE,
  CALC_UPDATED,
  CALC_UPDATED_LABEL,
  CHILD_CREDIT_2026,
  MEDIAN_ANNUAL,
  exampleRows,
  handCalculation,
  medianStateSummary,
  perCheck,
  retirementEffect,
  scheduleRows,
} from "../lib/biweeklyCalculator";

// This page owns "biweekly paycheck calculator", what biweekly pay is and how to calculate it.
// /biweekly-pay owns the pay-date calendar and the salary-by-salary chart; link there rather than repeat them.

const SITE = "https://www.paycheckscalculator.org";
const CANONICAL = `${SITE}/biweekly-paycheck-calculator`;
const IRS_15T = "https://www.irs.gov/publications/p15t";
const SSA_BASE = "https://www.ssa.gov/oact/cola/cbb.html";
const BLS_WEEKLY = "https://www.bls.gov/news.release/wkyeng.nr0.htm";
const CFR_778_104 = "https://www.ecfr.gov/current/title-29/section-778.104";
const BLS_PAY_PERIODS = "https://www.bls.gov/ces/publications/length-pay-period.htm";

const base = perCheck(CALC_DEFAULT_SALARY, "TX");
const TITLE = "Biweekly Paycheck Calculator 2026: Take-Home Pay by State";
const H1 = "Biweekly Paycheck Calculator: 2026 Take-Home Pay Every Two Weeks";
const DESCRIPTION = `Free 2026 biweekly paycheck calculator: enter salary or hourly pay and your state to see take-home on each of 26 checks. $75,000 a year nets ${dollars(base.net)} in Texas.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/biweekly-paycheck-calculator" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
  },
};

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : items.join(""));
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const countWord = (n: number) => ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][n] ?? String(n);

export default function BiweeklyPaycheck() {
  const examples = exampleRows();
  const schedules = scheduleRows();
  const s = medianStateSummary();
  const hand = handCalculation();
  const k401 = retirementEffect();
  const ca = perCheck(CALC_DEFAULT_SALARY, "CA");
  const nyc = perCheck(CALC_DEFAULT_SALARY, "NYC");
  const married = perCheck(CALC_DEFAULT_SALARY, "TX", { status: "married" });
  const head = perCheck(CALC_DEFAULT_SALARY, "TX", { status: "head" });
  const sixty = perCheck(60000, "TX");
  const sixtyCA = perCheck(60000, "CA");
  const hourly25 = perCheck(25 * 2080, "TX");
  const at75 = schedules.find(r => r.annual === CALC_DEFAULT_SALARY)!;
  const monthlyAverage75 = (at75.biweekly * 26) / 12;
  const first = examples[0];
  const last = examples[examples.length - 1];
  const noTaxNames = s.noTax.map(r => r.name).sort();
  const premiumOnly = s.premiumOnly.map(r => `${r.name} (${cents(r.premiums)})`);
  const taxDiff = (n: number) => cents(s.topNet - n);

  const faqs = [
    {
      q: "How many biweekly paychecks are there in a year?",
      a: "26. Paid every other week, you get two checks in most months and three in two months of the year. About once every 11 years the calendar fits 27 paydays into one year, and some employers then divide salary by 27.",
    },
    {
      q: "Is biweekly pay twice a month?",
      a: "No. Biweekly means every two weeks, which gives 26 paychecks a year. Twice a month is semimonthly pay, usually on the 15th and the last day, which gives 24 slightly larger paychecks.",
    },
    {
      q: "How do I calculate my biweekly paycheck after taxes?",
      a: `Divide your annual salary by 26 for the gross check. Subtract pre-tax deductions, federal income tax from the IRS Publication 15-T tables, 6.2% Social Security, 1.45% Medicare and any state tax. On $75,000 a year with no deductions in Texas that leaves ${cents(base.net)} per check.`,
    },
    {
      q: "How much is $60,000 a year biweekly after taxes?",
      a: `$60,000 a year is ${cents(sixty.gross)} per biweekly check before tax. A single filer keeps about ${cents(sixty.net)} in a state with no income tax and ${cents(sixtyCA.net)} in California.`,
    },
    {
      q: "How do I convert a biweekly paycheck to monthly income?",
      a: "Multiply the check by 26 and divide by 12, which is about 2.17 times the check. Multiplying by 2 understates monthly income, because it ignores the two extra checks each year.",
    },
    {
      q: "Why do I get 3 paychecks in some months?",
      a: "Twenty-six checks do not divide evenly into 12 months, so in two months of a normal year three paydays fall in the same month. The third check is withheld the same way as the others; it is not taxed more.",
    },
    {
      q: "Which state takes the least from a biweekly paycheck?",
      a: `${list(noTaxNames)} take no state tax, so a ${dollars(MEDIAN_ANNUAL)} salary keeps ${cents(s.topNet)} per check there. ${s.lowest.name} takes the most of the 52 locations we calculate: ${taxDiff(s.lowest.net)} per check at that salary.`,
    },
  ];

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Biweekly Paycheck Calculator",
    url: CANONICAL,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Calculate take-home pay on each of 26 biweekly paychecks after federal, state and FICA taxes, using 2026 withholding tables for all 50 states, DC and New York City.",
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: CANONICAL,
    dateModified: CALC_UPDATED,
    primaryImageOfPage: `${SITE}${CALC_STATE_IMAGE}`,
    about: "Biweekly paycheck calculation and take-home pay for employees paid every two weeks",
  };

  return (
    <main className="bw-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />

      <SiteHeader />

      {/* Hero + Calculator */}
      <section className="hero">
        <div className="eyebrow">26 PAYCHECKS PER YEAR · 2026 TAX TABLES</div>
        <h1>{H1}</h1>
        <div className="hero-intro">
          <p>
            Enter your salary or hourly wage and choose your state: this biweekly paycheck calculator shows what reaches your bank
            account every two weeks after federal income tax, Social Security, Medicare and state tax, using 2026 withholding tables.
          </p>
          <p>
            It opens on $75,000 a year for a single filer in Texas with no deductions: {cents(base.gross)} gross and{" "}
            <strong>{cents(base.net)} take-home</strong> per check. The same salary keeps {cents(ca.net)} in California and{" "}
            {cents(nyc.net)} in New York City. Add your 401(k) percentage and pre-tax premiums to match your pay stub.
          </p>
        </div>
        <PaycheckCalculator defaultFrequency="biweekly" defaultSalary={CALC_DEFAULT_SALARY} defaultRetirement={0} defaultPreTax={0} />
        <div className="trust-row">
          <span>Free &bull; No sign-up required</span>
          <span>IRS Publication 15-T withholding</span>
          <span>52 state and city tax engines</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">AFTER-TAX EXAMPLES</p>
        <h2>How Much Is a Biweekly Paycheck After Taxes?</h2>
        <section>
          <p>
            Divide the salary by 26 for the gross check, then take out federal income tax, Social Security (6.2%) and Medicare (1.45%).
            In a state with no wage tax, that is the whole list. Each row is what the biweekly paycheck calculator returns for a single
            filer with a standard 2026 W-4.
          </p>
          <div className="bw-table-wrap">
            <table className="bw-table">
              <thead>
                <tr>
                  <th>Salary</th>
                  <th>Gross per check</th>
                  <th>Federal income tax</th>
                  <th>Social Security</th>
                  <th>Medicare</th>
                  <th>Take-home</th>
                </tr>
              </thead>
              <tbody>
                {examples.map(row => (
                  <tr key={row.annual} className={row.annual === CALC_DEFAULT_SALARY ? "total" : undefined}>
                    <td>{dollars(row.annual)}</td>
                    <td>{cents(row.gross)}</td>
                    <td>{cents(row.federal)}</td>
                    <td>{cents(row.socialSecurity)}</td>
                    <td>{cents(row.medicare)}</td>
                    <td>{cents(row.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="bw-note">
            Single filer, standard W-4 (2020 or later), no pre-tax deductions, no state income tax (Texas). Columns can differ by a cent
            from rounding.
          </p>
          <p>
            Federal withholding is the part that grows fastest. It takes {pct(first.federal / first.gross)} of a {dollars(first.annual)}{" "}
            check and {pct(last.federal / last.gross)} of a {dollars(last.annual)} check, because more of each added dollar lands in the
            22% and 24% brackets. Social Security and Medicare stay at a flat 7.65% until wages pass the{" "}
            <a href={SSA_BASE} rel="noopener noreferrer">$184,500 Social Security wage base</a>.
          </p>
          <p>
            Filing status moves the check too. Married filing jointly on one income, $75,000 leaves {cents(married.net)} every two weeks,
            because the married table starts withholding later. Head of household lands in between at {cents(head.net)}.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BIWEEKLY PAY BASICS</p>
        <h2>What Is Biweekly Pay?</h2>
        <section>
          <p>
            Biweekly pay means a paycheck every other week, usually on the same weekday, so 26 paychecks a year. Each check covers a
            14-day pay period, often 80 hours for a full-time employee. It is the most common schedule in the US: in the latest{" "}
            <a href={BLS_PAY_PERIODS} rel="noopener noreferrer">Bureau of Labor Statistics count</a>, about 43% of private
            establishments paid every two weeks.
          </p>
          <p>
            Because the schedule follows the week rather than the month, most months get two checks and two months a year get three.
            The <a href="/biweekly-pay">biweekly pay chart</a> lists every 2026 and 2027 payday and which months pay three times.
          </p>
          <p>
            For how this compares with being paid on fixed dates, see{" "}
            <a href="/blog/semimonthly-vs-biweekly">semimonthly vs biweekly pay</a>; for 27-paycheck years and the other schedules,
            see <a href="/blog/how-many-pay-periods-in-a-year">how many pay periods are in a year</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">PAY SCHEDULES</p>
        <h2>Biweekly vs Semimonthly vs Monthly Paychecks</h2>
        <section>
          <p>
            Semimonthly pay arrives twice a month on fixed dates, such as the 15th and the last day: 24 checks. Monthly pay is 12. Annual
            pay and annual tax are the same on every schedule, so the only difference is how many pieces the year is cut into. To convert
            one check into another:
          </p>
          <ul className="bw-steps" style={{ listStyle: "disc" }}>
            <li><strong>Biweekly to semimonthly:</strong> check × 26 ÷ 24, about 1.083 times the check</li>
            <li><strong>Biweekly to monthly:</strong> check × 26 ÷ 12, about 2.167 times the check (not 2)</li>
            <li><strong>Semimonthly to biweekly:</strong> check × 24 ÷ 26, about 0.923 times the check</li>
          </ul>
          <div className="bw-table-wrap">
            <table className="bw-table">
              <thead>
                <tr>
                  <th>Salary</th>
                  <th>Biweekly check</th>
                  <th>Semimonthly check</th>
                  <th>Monthly check</th>
                  <th>Two-check month</th>
                  <th>Three-check month</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map(row => (
                  <tr key={row.annual}>
                    <td>{dollars(row.annual)}</td>
                    <td>{cents(row.biweekly)}</td>
                    <td>{cents(row.semimonthly)}</td>
                    <td>{cents(row.monthly)}</td>
                    <td>{cents(row.twoChecks)}</td>
                    <td>{cents(row.threeChecks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="bw-note">Take-home per check, single filer in Texas, standard W-4, no deductions, 2026 withholding tables.</p>
          <p>
            The budgeting trap is treating two biweekly checks as a month. At $75,000, two checks come to {cents(at75.twoChecks)} while
            the monthly average is {cents(monthlyAverage75)}, so ten months of the year run {cents(monthlyAverage75 - at75.twoChecks)}{" "}
            short of the average. The two three-check months make it up. Many households budget on two checks and send the third to
            savings or debt.
          </p>
          <p>
            Moving from a semimonthly job to a biweekly one at the same salary? Each check shrinks by about 7.7%, from{" "}
            {cents(at75.semimonthly)} to {cents(at75.biweekly)} at $75,000, but two more checks arrive each year.
          </p>
        </section>
      </article>

      <article className="long-seo" id="by-state">
        <p className="kicker">BY STATE</p>
        <h2>Biweekly Paycheck Calculator by State</h2>
        <section>
          <p>
            State tax is the biggest reason two people on the same salary bring home different biweekly checks. The table runs the median
            full-time pay, {dollars(MEDIAN_ANNUAL)} a year (${FULL_TIME_MEDIAN_WEEKLY.toLocaleString("en-US")} a week, per the{" "}
            <a href={BLS_WEEKLY} rel="noopener noreferrer">BLS</a>), through all 52 of our location engines: a{" "}
            {dollars(s.gross)} gross check for a single filer.
          </p>
          <figure className="bracket-figure">
            <img
              src={CALC_STATE_IMAGE}
              width={CALC_STATE_IMAGE_SIZE.width}
              height={CALC_STATE_IMAGE_SIZE.height}
              loading="lazy"
              decoding="async"
              alt={`Biweekly paycheck calculator results by state: take-home per check on the ${dollars(MEDIAN_ANNUAL)} median salary, from ${cents(s.topNet)} in Texas to ${cents(s.lowest.net)} in ${s.lowest.name}`}
            />
            <figcaption>Take-home per biweekly check on {dollars(MEDIAN_ANNUAL)} a year. The purple slice is state and local tax plus state payroll premiums.</figcaption>
          </figure>
          <p>
            {countWord(s.noTax.length)} states take nothing: {list(noTaxNames)}. {list(s.premiumOnly.map(r => r.name))} have no wage income tax
            either, but withhold state payroll premiums: {list(premiumOnly)} per check. {s.lightestIncomeTax?.name} has the lightest
            income tax, {cents(s.lightestIncomeTax?.stateIncome ?? 0)} per check.
          </p>
          <p>
            At the other end, {s.lowest.name} residents keep {cents(s.lowest.net)}, which is {cents(s.gap)} less per check than in Texas
            and {dollars(s.gapYear)} a year. The middle location, {s.typical.name}, keeps {cents(s.typical.net)}. Disability and
            paid-leave premiums such as California SDI and the New Jersey, New York and Massachusetts programs are included in the state
            column.
          </p>
          <details className="bw-all-states" open>
            <summary>All 52 locations, ranked by take-home</summary>
            <div className="bw-table-wrap">
              <table className="bw-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th style={{ textAlign: "left" }}>Location</th>
                    <th>State tax and premiums</th>
                    <th>Take-home per check</th>
                  </tr>
                </thead>
                <tbody>
                  {s.rows.map(loc => (
                    <tr key={loc.slug}>
                      <td>{loc.rank}</td>
                      <td style={{ textAlign: "left" }}><a href={`/biweekly/${loc.slug}`}>{loc.name}</a></td>
                      <td>{loc.state < 0.005 ? "$0.00" : cents(loc.state)}</td>
                      <td>{cents(loc.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="bw-note">
              {dollars(MEDIAN_ANNUAL)} a year, single filer, standard federal and state withholding forms, no local tax entered, no
              pre-tax deductions. Open a state for take-home at nine salary levels.
            </p>
          </details>
          <p>
            For local taxes, state allowances and every state-specific input, use the full state calculators:{" "}
            <a href="/california-paycheck-calculator">California</a>, <a href="/texas-paycheck-calculator">Texas</a>,{" "}
            <a href="/florida-paycheck-calculator">Florida</a>, <a href="/new-york-paycheck-calculator">New York</a> and{" "}
            <a href="/new-jersey-paycheck-calculator">New Jersey</a>, or <a href="/state-paycheck-calculators">all states</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BY HAND</p>
        <h2>How to Calculate a Biweekly Paycheck by Hand</h2>
        <section>
          <p>Here is the $75,000 Texas check from the biweekly paycheck calculator, worked the way payroll software does it:</p>
          <ol className="bw-steps">
            <li>
              <strong>Gross pay:</strong> $75,000 ÷ 26 = {cents(hand.check.gross)}.
            </li>
            <li>
              <strong>Pre-tax deductions:</strong> 401(k) and cafeteria-plan premiums come off before income tax. None in this example.
            </li>
            <li>
              <strong>Federal income tax:</strong> the{" "}
              <a href={IRS_15T} rel="noopener noreferrer">IRS Publication 15-T</a> annual method subtracts{" "}
              {dollars(hand.adjustment)} from annual wages, leaving {dollars(hand.adjusted)}. That falls in the{" "}
              {Math.round(hand.row.rate * 100)}% row: {dollars(hand.row.base)} plus {Math.round(hand.row.rate * 100)}% of the amount
              over {dollars(hand.row.from)}, or {dollars(hand.tentative)} a year. Divided by 26: {cents(hand.check.federal)}.
            </li>
            <li>
              <strong>Social Security and Medicare:</strong> 6.2% × {cents(hand.check.gross)} = {cents(hand.check.socialSecurity)}, and
              1.45% = {cents(hand.check.medicare)}.
            </li>
            <li>
              <strong>State tax:</strong>{" "}none in Texas. In other states, use that state’s withholding formula.
            </li>
            <li>
              <strong>Take-home:</strong> {cents(hand.check.gross)} − {cents(hand.check.federal)} − {cents(hand.check.socialSecurity)} −{" "}
              {cents(hand.check.medicare)} = <strong>{cents(hand.check.net)}</strong>.
            </li>
          </ol>
          <p>
            For quick checks without taxes, the gross formula is all you need: annual salary ÷ 26. Going the other way, a biweekly gross
            × 26 is your annual pay. Partway through the year, the YTD gross on your stub ÷ cheques received × 26 does the same
            job — the <a href="/ytd-calculator">YTD calculator</a> turns YTD income from your pay stub into monthly and annual figures.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOURLY PAY</p>
        <h2>Biweekly Paychecks for Hourly Workers</h2>
        <section>
          <p>
            For hourly pay, multiply your rate by the hours in the two-week period. At $25 an hour for 80 hours, the gross check is
            $2,000 and take-home is about {cents(hourly25.net)} in a state with no income tax.
          </p>
          <p>
            Overtime is the catch. Federal law counts overtime per workweek and{" "}
            <a href={CFR_778_104} rel="noopener noreferrer">does not allow averaging two weeks</a>. Work 50 hours one week and 30 the next,
            and the check covers 80 hours but includes 10 overtime hours: 40 × $25 + 10 × $37.50 + 30 × $25 = $2,125, not $2,000. The
            exception is hospitals and residential care facilities, which may agree with employees on a 14-day period with overtime after 8
            hours a day or 80 hours in the period. California adds daily overtime after 8 hours in any workday.
          </p>
          <p>
            The <a href="/hourly-paycheck-calculator">hourly paycheck calculator</a> handles regular and overtime hours on any schedule.
            Common rates:{" "}
            {[20, 22, 25, 30, 35].map((rate, i, all) => (
              <span key={rate}>
                {i > 0 && (i === all.length - 1 ? " and " : ", ")}
                <a href={`/hourly/${rate}-paycheck-calculator`}>${rate} an hour</a>
              </span>
            ))}
            .
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHAT CHANGES YOUR CHECK</p>
        <h2>What Changes Your Biweekly Paycheck</h2>
        <section>
          <p>
            <strong>401(k) contributions.</strong> A {k401.pct}% contribution on $75,000 is {cents(k401.contribution)} per check, but
            take-home falls only {cents(k401.dropTX)} in Texas because the money skips federal income tax. In California it falls{" "}
            {cents(k401.dropCA)}, since state tax drops as well. Social Security and Medicare still apply to 401(k) money.
          </p>
          <p>
            <strong>Health, dental and vision premiums.</strong> Premiums paid through a cafeteria plan skip income tax and Social Security
            and Medicare, so each pre-tax dollar costs you less than a dollar of take-home.
          </p>
          <p>
            <strong>Children on your W-4.</strong> Each child claimed in Step 3 adds {dollars(CHILD_CREDIT_2026)} of credit, which cuts
            federal withholding by about {cents(CHILD_CREDIT_2026 / 26)} per biweekly check until the withholding reaches zero.
          </p>
          <p>
            <strong>Three-check months.</strong> The third check is withheld exactly like the other two. If your employer takes benefit
            premiums from 24 checks instead of 26, the third check skips them and comes out larger.
          </p>
          <p>
            <strong>Bonuses.</strong> A bonus paid separately from regular wages is usually withheld at a flat 22% for federal tax, plus
            Social Security, Medicare and any state supplemental rate, so the bonus check can look heavily taxed even when your annual tax
            is unchanged.
          </p>
        </section>
      </article>

      <section className="seo-section">
        <h2>Biweekly Paychecks by Salary and Hourly Wage</h2>
        <p className="section-intro">
          See one check worked out by state and filing status, or the{" "}
          <a href="/biweekly-pay" style={{ color: "var(--blue)" }}>biweekly pay chart and 2026–27 pay dates</a>:
        </p>
        <ul className="bw-links bw-links-compact">
          {BIWEEKLY_PAGES.map(page => (
            <li key={page.slug}><a href={`/biweekly-pay/${page.slug}`}>{page.lower} biweekly</a></li>
          ))}
        </ul>
      </section>

      <SituationHub
        kicker="BIWEEKLY PAY SITUATIONS"
        heading="Biweekly Paychecks With a Bonus, Dependents, or Child Support"
        intro="A biweekly check changes when a bonus is paid, when you claim children on your W-4, or when a support order is withheld. These state calculators show the effect on each of your 26 paychecks."
      />

      <article className="long-seo methodology-section">
        <p className="kicker">METHOD</p>
        <h2>How Does a Biweekly Paycheck Calculator Work?</h2>
        <section>
          <p>
            The calculator annualizes your pay (gross check × 26), subtracts pre-tax deductions, and computes each tax on the annual
            figure before dividing by 26 again. That is how payroll systems withhold, and it is why every regular check in a year comes
            out the same.
          </p>
          <ul className="bw-steps" style={{ listStyle: "disc" }}>
            <li>
              <strong>Federal income tax:</strong> IRS Publication 15-T percentage method for automated payroll, Form W-4 from 2020 or
              later, Step 2 unchecked.
            </li>
            <li>
              <strong>Social Security and Medicare:</strong> 6.2% up to the $184,500 wage base and 1.45% on all wages, plus 0.9% Additional
              Medicare above $200,000.
            </li>
            <li>
              <strong>State tax:</strong>{" "}each state’s 2026 withholding formula or table, plus state disability, paid-leave and
              long-term-care premiums where they apply, and New York City resident tax.
            </li>
            <li>
              <strong>Not modeled:</strong> W-4 Step 2 multiple jobs, year-to-date wage caps reached mid-year, garnishments and automatic
              local tax lookup by address.
            </li>
          </ul>
          <p>
            Sources and update history are on the <a href="/methodology">methodology page</a>. Reviewed by the Paycheck Calculator
            editorial team; last updated {CALC_UPDATED_LABEL}.
          </p>
        </section>
      </article>

      <section className="seo-section faq-section">
        <h2>Frequently Asked Questions</h2>
        {faqs.map(f => (
          <details key={f.q} open>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      <section className="seo-section disclaimer-section">
        <h2>Disclaimer</h2>
        <p>
          This biweekly paycheck calculator provides estimates only. Actual paycheck amounts may vary based on employer payroll systems,
          tax withholding, benefits, deductions, and personal financial circumstances.
        </p>
      </section>

      <SiteFooter />
    </main>
  );
}
