import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import IncomeCalculator from "../components/IncomeCalculator";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";

// Gross-pay conversion only. Take-home pay belongs to the paycheck calculators and
// every state page; this page must never answer "after tax" or it competes with them.

const HOURS_PER_YEAR = 2080; // 40 hours × 52 weeks
const SALARY_ROWS = [40000, 50000, 60000, 75000, 100000, 150000];
const HOURLY_ROWS = [15, 18, 20, 25, 30, 35, 40, 50];

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1000 && n % 1 !== 0 ? 2 : 0 }).format(n);

const FAQS: StandaloneSeo["faqs"] = [
  {
    q: "How do I convert an hourly wage to annual income?",
    a: "Multiply the hourly rate by the hours you work in a week, then by 52. At 40 hours a week that is 2,080 hours a year, so $25 an hour is $52,000 a year. Part-time or seasonal work changes the annual figure: 25 hours a week at $25 is 1,300 hours, or $32,500.",
  },
  {
    q: "How do I turn a salary into an hourly rate?",
    a: "Divide the annual salary by 2,080 for a 40-hour week. A $60,000 salary is $28.85 an hour, and $100,000 is $48.08. If you work more than 40 hours, divide by the real total instead — 50-hour weeks are 2,600 hours a year, so $60,000 becomes $23.08 an hour.",
  },
  {
    q: "How many biweekly and semimonthly paychecks are in a year?",
    a: "A biweekly schedule pays 26 checks a year, because 52 weeks divided by two is 26. A semimonthly schedule pays 24, because it pays twice a month. The annual total is the same, but each biweekly check is smaller, and two months a year hold three biweekly checks rather than two.",
  },
  {
    q: "Is a bonus included in annual income?",
    a: "For gross income, yes: a bonus is wages, so add it to salary to get total annual pay. What makes bonuses feel different is withholding, not tax. Employers usually withhold a flat 22% federal rate on supplemental wages under $1 million, then reconcile the real bracket when you file, so a bonus can look overtaxed in the month it lands.",
  },
  {
    q: "How is 1099 income different from a salary?",
    a: "A 1099 figure is gross receipts, not take-home pay. Nothing is withheld, you subtract ordinary business expenses to reach net profit, and you pay income tax plus a 15.3% self-employment tax on 92.35% of that profit. That is why a contractor rate is usually higher than the equivalent hourly wage: the contractor covers both halves of Social Security and Medicare.",
  },
  {
    q: "Does overtime count toward annual income?",
    a: "Yes, if it is regular. Under the Fair Labor Standards Act, hours over 40 in a workweek are paid at 1.5× the regular rate, so a steady 45-hour week adds 5 overtime hours every week, or 260 a year. Non-discretionary bonuses and shift differentials also raise the regular rate before the 1.5 multiplier is applied, which lifts overtime pay further.",
  },
  {
    q: "Why is monthly income not just annual pay divided by 12?",
    a: "It usually is for budgeting, but not for actual cash flow. A biweekly schedule pays 26 checks, and 26 does not split evenly into 12 months, so ten months bring two checks and two months bring three. Annual income divided by 12 is the average month, not what a given month deposits.",
  },
  {
    q: "Does this income calculator subtract taxes?",
    a: "No. It converts gross pay between hourly, daily, weekly, biweekly, semimonthly, monthly and annual amounts. For take-home pay after federal income tax, state income tax, Social Security and Medicare, use the paycheck calculator for your state or the salary after-tax pages.",
  },
];

const SEO: StandaloneSeo = {
  slug: "income-calculator",
  title: "Income Calculator 2026 – Hourly, Weekly, Monthly & Annual Pay",
  description:
    "Convert income between hourly, weekly, biweekly, monthly and annual pay before tax. Includes overtime, bonuses and 1099 gross income, with the formulas.",
  crumb: "Income Calculator",
  appName: "Income Calculator",
  faqs: FAQS,
};

export const metadata: Metadata = standaloneMetadata(SEO);

export default function IncomeCalculatorPage() {
  const schemas = standaloneSchemas(SEO);

  return (
    <main>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}

      <SiteHeader />

      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <span>Income Calculator</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">GROSS INCOME · 2026</div>
        <h1>Income Calculator: Hourly, Weekly, Monthly and Annual Pay</h1>
        <p className="hero-copy">
          Enter one figure — an hourly rate, a weekly check, a monthly budget or a salary — and this{" "}
          <strong>income calculator</strong> converts it into every other pay period before tax. Overtime hours and a
          yearly bonus are added on top, and a 1099 toggle keeps contract income separate from W-2 wages. Every number
          here is gross pay; for take-home pay, follow the links to the <a href="/salary">salary after-tax</a> and state
          paycheck calculators.
        </p>
      </section>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 20px 40px" }}>
        <IncomeCalculator />
      </div>

      <article className="long-seo">
        <p className="kicker">THE CONVERSION</p>
        <h2>Calculator for Income: One Number, Every Pay Period</h2>
        <section>
          <p>
            An income figure only means something next to the period it covers. A $1,200 check is a completely different
            life depending on whether it arrives weekly, biweekly or monthly, and an hourly rate hides the same
            difference. This <strong>calculator for income</strong> exists to remove that ambiguity: give it any one
            period and it returns the annual, monthly, biweekly, weekly, daily and hourly equivalents.
          </p>
          <p>
            The table below does the work for the salary levels people ask about most, at a standard 40-hour week. All
            figures are gross — before federal income tax, state income tax, Social Security and Medicare.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Annual</th>
                  <th>Monthly</th>
                  <th>Biweekly (26)</th>
                  <th>Weekly (52)</th>
                  <th>Hourly (2,080 h)</th>
                </tr>
              </thead>
              <tbody>
                {SALARY_ROWS.map((annual) => (
                  <tr key={annual}>
                    <td>{usd(annual)}</td>
                    <td>{usd(annual / 12)}</td>
                    <td>{usd(annual / 26)}</td>
                    <td>{usd(annual / 52)}</td>
                    <td>{usd(annual / HOURS_PER_YEAR)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Two things trip people up. First, monthly is not a pay period most employers use — it is a budgeting
            average, and a biweekly schedule will actually deposit 26 checks across 12 months, with two three-check
            months. Second, the hourly column assumes 2,080 hours. Work 45 hours a week and the same salary is worth
            less per hour, because the divisor grows while the salary does not.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">SALARY TO HOURLY</p>
        <h2>Income Calculator Salary: What a Salary Really Pays per Hour</h2>
        <section>
          <p>
            Used as an <strong>income calculator salary</strong> tool, the same maths answers a different question: what
            is this job actually paying me per hour? Divide the salary by the hours you really work. At 40 hours a week
            that is 2,080 hours a year; at 50 hours it is 2,600, and the effective rate drops by a fifth.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Salary</th>
                  <th>40 h/week</th>
                  <th>45 h/week</th>
                  <th>50 h/week</th>
                  <th>Hours to earn $1,000</th>
                </tr>
              </thead>
              <tbody>
                {[50000, 60000, 75000, 100000].map((salary) => (
                  <tr key={salary}>
                    <td>{usd(salary)}</td>
                    <td>{usd(salary / 2080)}</td>
                    <td>{usd(salary / 2340)}</td>
                    <td>{usd(salary / 2600)}</td>
                    <td>{(1000 / (salary / 2080)).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Salaried employees are usually exempt from overtime, so those extra hours are unpaid by design — the hourly
            figure above is the honest comparison, not a claim you are owed 1.5× for them. Compare it with the hourly
            rate on offer before treating two job offers as equal. Our{" "}
            <a href="/hourly-paycheck-calculator">hourly paycheck calculator</a> handles the after-tax side once you pick a
            rate, and <a href="/what-is-annual-income">what counts as annual income</a> covers which pay components belong
            in the yearly total.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FORMULAS</p>
        <h2>How to Convert Hourly, Weekly, Biweekly, Monthly and Annual Income</h2>
        <section>
          <p>Every conversion runs through annual pay. Convert in, then convert out — that avoids compounding rounding errors.</p>
          <ul className="checklist">
            <li><strong>Hourly → annual:</strong> rate × hours per week × 52. At 40 hours, rate × 2,080.</li>
            <li><strong>Annual → hourly:</strong> annual ÷ (hours per week × 52). At 40 hours, annual ÷ 2,080.</li>
            <li><strong>Weekly → annual:</strong> weekly × 52. <strong>Annual → weekly:</strong> annual ÷ 52.</li>
            <li><strong>Biweekly → annual:</strong> check × 26. <strong>Annual → biweekly:</strong> annual ÷ 26.</li>
            <li><strong>Semimonthly → annual:</strong> check × 24. <strong>Annual → semimonthly:</strong> annual ÷ 24.</li>
            <li><strong>Monthly → annual:</strong> monthly × 12. <strong>Annual → monthly:</strong> annual ÷ 12.</li>
            <li><strong>Daily → annual:</strong> day rate × days worked. Five days a week is 260 days.</li>
          </ul>
          <h3>Hourly rates at a glance</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Hourly</th>
                  <th>Weekly (40 h)</th>
                  <th>Biweekly (80 h)</th>
                  <th>Monthly average</th>
                  <th>Annual (2,080 h)</th>
                </tr>
              </thead>
              <tbody>
                {HOURLY_ROWS.map((rate) => (
                  <tr key={rate}>
                    <td>${rate.toFixed(2)}</td>
                    <td>{usd(rate * 40)}</td>
                    <td>{usd(rate * 80)}</td>
                    <td>{usd((rate * HOURS_PER_YEAR) / 12)}</td>
                    <td>{usd(rate * HOURS_PER_YEAR)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Need the annual, weekly and biweekly split for a specific salary? The{" "}
            <a href="/biweekly-pay">biweekly pay chart</a> lists pay dates and per-check amounts, and the{" "}
            <a href="/salary">salary calculator</a> goes the other way, from annual pay down to checks.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">OVERTIME</p>
        <h2>Overtime Income: Time and a Half on Top of Base Pay</h2>
        <section>
          <p>
            Overtime is the same hourly rate multiplied by 1.5 for every hour above 40 in a workweek. On $20 an hour,
            time and a half is $30, so five overtime hours a week add $150 weekly — $7,800 a year if they are steady.
            That is a large enough change to move you between the salary rows above, which is why the calculator takes
            overtime hours as an input rather than assuming a 40-hour week.
          </p>
          <p>
            Two rules change the arithmetic. The regular rate is not always the posted wage: non-discretionary bonuses,
            shift differentials and production incentives are folded into it before the 1.5 multiplier, so they raise
            overtime pay too. And the 40-hour count is per workweek, not per pay period, so 50 hours one week and 30 the
            next still owes 10 overtime hours. The <a href="/overtime-calculator">overtime calculator</a> breaks the
            premium out separately, and <a href="/no-tax-on-overtime">no tax on overtime</a> explains the 2025–2028
            federal deduction that applies to that premium.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BONUS</p>
        <h2>Bonus Income Before Tax: Where It Fits in Annual Pay</h2>
        <section>
          <p>
            A bonus is wages, so for gross income it simply adds to the annual total — salary plus bonus is your yearly
            pay, and dividing that by 2,080 gives the true hourly equivalent. Enter it in the bonus field and the
            calculator spreads it across every period.
          </p>
          <p>
            What makes a bonus feel different is withholding, not tax. Employers usually withhold a flat 22% federal
            rate on supplemental wages under $1 million, which can be too much for a lower earner and too little for a
            high earner; the difference settles when you file. Commissions work the same way but are often paid every
            period, so they behave more like a variable salary than a one-off. For the withholding mechanics, see{" "}
            <a href="/tax-on-commission">tax on commission</a> and the{" "}
            <a href="/gross-up-calculator">gross-up calculator</a> if you need a target net figure.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">1099</p>
        <h2>1099 Income: Gross Contract Pay and What It Leaves Out</h2>
        <section>
          <p>
            Switch the income type to 1099 and the figures become gross receipts. Nothing is withheld, so the annual
            number is money you receive, not money you keep: ordinary business expenses come off first, and then income
            tax and self-employment tax apply to the profit.
          </p>
          <p>
            Self-employment tax is the big structural difference. As an employee your employer pays half of Social
            Security and Medicare; as a contractor you pay both halves, 15.3% on 92.35% of net profit, up to the Social
            Security wage base. That is why a 1099 rate needs to be meaningfully higher than the equivalent W-2 hourly
            wage before the two are comparable. The{" "}
            <a href="/self-employment-tax-calculator">self-employment tax calculator</a> handles that side, and the{" "}
            <a href="/estimated-tax-worksheet">estimated tax worksheet</a> covers the quarterly payments that replace
            withholding.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BY STATE</p>
        <h2>Income Calculator by State</h2>
        <section>
          <p>
            Gross conversion is identical in every state; state tax is what changes what you keep. Each state page
            carries its own annual income conversion module and an after-tax paycheck calculator:
          </p>
          <div className="tool-links">
            <a href="/texas-paycheck-calculator">
              <b>Income Calculator for Texas</b>
              <span>No state income tax — gross and take-home are closest →</span>
            </a>
            <a href="/california-paycheck-calculator">
              <b>Income Calculator for California</b>
              <span>Progressive brackets plus SDI →</span>
            </a>
            <a href="/new-york-paycheck-calculator">
              <b>Income Calculator for New York</b>
              <span>State and NYC resident tax →</span>
            </a>
            <a href="/state-paycheck-calculators">
              <b>All state paycheck calculators</b>
              <span>Every state, one list →</span>
            </a>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FAQ</p>
        <h2>Income Calculator — Frequently Asked Questions</h2>
        <section>
          {FAQS.map((f, i) => (
            <details key={i}>
              <summary>{f.q}<span>+</span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
