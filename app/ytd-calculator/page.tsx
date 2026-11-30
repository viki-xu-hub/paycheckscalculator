import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import YtdCalculator from "../components/YtdCalculator";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";

const SEO: StandaloneSeo = {
  slug: "ytd-calculator",
  title: "YTD Calculator 2026 — Year to Date Income",
  description:
    "Free YTD calculator. Enter year-to-date income and the date it runs through to get average monthly income, daily income and projected annual income — plus how to calculate YTD by hand.",
  crumb: "YTD Calculator",
  appName: "YTD Calculator",
  faqs: [
    {
      q: "How do I calculate YTD income?",
      a: "Add up every gross payment from 1 January to the date you are measuring — or read the YTD gross line on your latest pay stub, which payroll has already totalled. To turn it into an average, divide by months elapsed (YTD ÷ 8 through 31 August) for monthly income; to project the year, divide by pay periods already paid and multiply by pay periods in a year.",
    },
    {
      q: "What does a YTD pay calculator do?",
      a: "A YTD pay calculator takes the year-to-date pay figure from your stub and averages it out: monthly income, daily income and what the full year will come to if the pattern holds. This one needs just two inputs — YTD income and the date it runs through — with an optional pay-period mode if you know how many cheques you have had.",
    },
    {
      q: "What does YTD mean on a pay stub?",
      a: "Year to date — the running total of everything paid or withheld since 1 January. Most stubs show a YTD column beside the current period: YTD gross, YTD federal tax, YTD Social Security, YTD deductions. It resets every January regardless of when you were hired.",
    },
    {
      q: "How do I calculate monthly income from YTD?",
      a: "Divide the YTD gross by the number of pay periods already paid, then multiply by the periods in a year and divide by 12. If you are paid biweekly and have had 17 checks totalling $38,000, that is $2,235.29 per period × 26 ÷ 12 = about $4,843 a month.",
    },
    {
      q: "How do lenders use YTD income?",
      a: "Mortgage and loan underwriters annualise your most recent stub and compare it with your W-2 history. A YTD projection well above your prior year raises questions about whether the extra is sustainable; well below it suggests reduced hours. Bonus and commission income is usually averaged over two years rather than annualised from a single stub.",
    },
    {
      q: "Why does my YTD gross not match my salary so far?",
      a: "Common causes: you started mid-year, there was unpaid leave, a bonus or commission landed in one period, a pay rise took effect partway through, or the stub covers a period that ended before the calendar date. Overtime is the biggest single source of variation in hourly roles.",
    },
    {
      q: "What is the difference between YTD gross pay and YTD net pay?",
      a: "YTD gross pay is everything you earned since 1 January before any deduction. YTD net pay is what is left after federal and state income tax, Social Security, Medicare, 401(k), health premiums and other deductions — the amount that actually reached your account. Net is usually 20–30% below gross. Lenders, landlords and income-based programmes almost always want the gross figure; use net only for budgeting.",
    },
    {
      q: "How many pay periods are in a year?",
      a: "52 weekly, 26 biweekly, 24 semimonthly, 12 monthly. Biweekly and semimonthly are easy to confuse: biweekly means every two weeks and produces 26 cheques, with two months a year containing three; semimonthly means twice a month, always 24, usually on fixed dates.",
    },
    {
      q: "Can I use YTD to check my tax withholding?",
      a: "Yes, and it is a good mid-year habit. Compare YTD federal tax against what you would owe on the projected annual figure. A large gap in either direction means the W-4 needs adjusting — there is still time to fix it before filing, and correcting it in autumn spreads the change over fewer remaining cheques.",
    },
  ],
};

export const metadata: Metadata = standaloneMetadata(SEO);

export default function YtdCalculatorPage() {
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
        <span>YTD Calculator</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">YEAR TO DATE · 2026</div>
        <h1>YTD Calculator</h1>
        <p className="hero-copy">
          Project your year from a pay stub: enter YTD income and the date it runs through to get
          monthly, daily and annual income.
        </p>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <YtdCalculator />
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">BY HAND</p>
        <h2>How to Calculate YTD Income by Hand</h2>
        <section>
          <p>
            This <strong>YTD calculator</strong> — a year to date calculator, YTD income
            calculator, YTD salary calculator or YTD paycheck calculator, whichever name you
            searched — runs two formulas. Both start from YTD gross: the running total of pay
            since 1 January, printed on every pay stub.
          </p>
          <h3>The formulas</h3>
          <ul className="checklist">
            <li><strong>Monthly average</strong> = YTD income ÷ months elapsed</li>
            <li><strong>Daily average</strong> = YTD income ÷ days elapsed since 1 January</li>
            <li><strong>Annualised income</strong> = YTD income ÷ pay periods paid × pay periods per year</li>
          </ul>
          <h3>Example 1: by date</h3>
          <p>
            Your stub shows <strong>$40,000</strong> YTD gross through <strong>31 August</strong>.
            Eight months have passed, so $40,000 ÷ 8 = <strong>$5,000 a month</strong>. 31 August
            is day 243 of 2026, so $40,000 ÷ 243 = <strong>$164.61 a day</strong>. Twelve months
            at $5,000 projects <strong>$60,000 for the year</strong>.
          </p>
          <h3>Example 2: by pay periods</h3>
          <p>
            You are paid biweekly and have had <strong>17 cheques</strong> totalling{" "}
            <strong>$38,000</strong>. $38,000 ÷ 17 = $2,235.29 per cheque; × 26 cheques a year ={" "}
            <strong>$58,117.65 annualised</strong>, or $4,843.14 a month. This is the method a
            mortgage underwriter uses, because it ignores where pay dates happen to fall in the
            calendar.
          </p>
          <p>
            Use gross, not net, for both. If your stub only shows YTD net pay, the answer is your
            take-home pace rather than your income — fine for a budget, but 20–30% below what a
            lender will count.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">READING THE STUB</p>
        <h2>What YTD Means and Which Number to Use</h2>
        <section>
          <p>
            <strong>Year to date</strong> is the cumulative total since 1 January. Your stub
            carries a YTD column alongside the current pay period, and every line has one: gross
            pay, each tax, each deduction, and net pay.
          </p>
          <p>
            The distinction that matters before you project anything is gross versus net. YTD
            gross is the figure before deductions and the one lenders, landlords and benefit
            programmes ask for. YTD net is what reached your bank. Projecting from net when
            someone asked for gross understates your income by 20–30%.
          </p>
          <h3>The YTD lines worth checking</h3>
          <ul className="checklist">
            <li><strong>YTD gross</strong> — total earnings before anything comes out</li>
            <li><strong>YTD federal tax</strong> — compare against projected annual liability to catch a W-4 problem early</li>
            <li><strong>YTD Social Security</strong> — stops once wages reach the $184,500 wage base for 2026; Medicare keeps going</li>
            <li><strong>YTD pre-tax deductions</strong> — 401(k), health premiums and HSA contributions, useful for tracking against annual limits</li>
          </ul>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE PROJECTION</p>
        <h2>How to Annualise a YTD Figure</h2>
        <section>
          <p>
            Two steps. Divide YTD gross by pay periods already paid to get an average per period,
            then multiply by the periods in a full year.
          </p>
          <p>
            Counting the periods is where it goes wrong. Use the number of cheques actually
            received, not the calendar month. Someone paid biweekly in mid-July has usually had 14
            or 15 cheques, not 13 — biweekly pay produces 26 a year, so two months contain three
            pay dates rather than two.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Frequency</th>
                  <th>Periods per year</th>
                  <th>Typical by 30 June</th>
                  <th>Annualise by</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Weekly</td><td>52</td><td>26</td><td>YTD ÷ periods × 52</td></tr>
                <tr><td>Biweekly</td><td>26</td><td>13</td><td>YTD ÷ periods × 26</td></tr>
                <tr><td>Semimonthly</td><td>24</td><td>12</td><td>YTD ÷ periods × 24</td></tr>
                <tr><td>Monthly</td><td>12</td><td>6</td><td>YTD ÷ periods × 12</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            The projection assumes the rest of the year resembles the part already paid. That
            assumption breaks for anyone with seasonal overtime, quarterly commission, an
            end-of-year bonus, or a raise that landed partway through. It is exactly why
            underwriters ask for two years of W-2s alongside the stub rather than trusting the
            annualised figure on its own.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">USING IT</p>
        <h2>Mid-Year Checks Worth Doing</h2>
        <section>
          <p>
            <strong>Is your withholding on track?</strong> Project the year, work out the tax on
            that income (the <a href="/2027-tax-brackets">2027 tax brackets</a> are already published if
            you are projecting into next year), and compare with YTD federal tax scaled up the same way. A large refund
            means you have lent the government money interest-free; a large balance due means a
            penalty risk. Either way a new W-4 fixes it, and doing it in summer spreads the
            correction over more remaining cheques than doing it in November.
          </p>
          <p>
            <strong>Will you hit the 401(k) limit?</strong> Divide YTD contributions by periods
            paid and project forward. Hitting the annual cap early stops your contributions — and
            with them any employer match on later cheques, unless your plan trues up at year end.
          </p>
          <p>
            <strong>Have you passed the Social Security wage base?</strong> Once YTD wages exceed
            $184,500, the 6.2% stops and your take-home rises for the rest of the year. Worth
            knowing before you mistake it for a payroll error.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FAQ</p>
        <h2>YTD Calculator — Frequently Asked Questions</h2>
        <section>
          {SEO.faqs.map((f, i) => (
            <details key={i}>
              <summary>{f.q}<span>+</span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED</p>
        <h2>More Pay and Tax Calculators</h2>
        <section>
          <ul className="checklist">
            <li><a href="/">Paycheck Calculator — take-home pay by state</a></li>
            <li><a href="/what-is-annual-income">What Is Annual Income?</a></li>
            <li><a href="/income-calculator">Income Calculator — convert hourly, weekly and annual pay</a></li>
            <li><a href="/post-tax-deductions">Pre-Tax vs Post-Tax Deductions</a></li>
            <li><a href="/overtime-calculator">Overtime Calculator</a></li>
          </ul>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
