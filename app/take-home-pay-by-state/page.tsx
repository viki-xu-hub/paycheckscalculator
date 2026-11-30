import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import statesData from "../data/states.json";
import { TAKE_HOME_STATE_COPY, takeHomeFigures, usd0 } from "../lib/takeHomePay";
import type { SupportedState } from "../lib/payroll";

const YEAR = "2026";
const PATH = "/take-home-pay-by-state";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `Take-Home Pay by State ${YEAR} – All 50 States Compared`;
const DESCRIPTION = `Compare take-home pay in all 50 states on a $75,000 salary. See annual and biweekly net pay, state income tax, and the states with no wage income tax.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website" },
};

const GROSS = 75000;
const STATUS = "single" as const;

type StateRow = {
  name: string;
  abbr: string;
  slug: string;
  taxType: string;
  hasStateTax: boolean;
  net: number;
  biweekly: number;
  stateCost: number;
  effectiveRate: number;
  rank: number;
};

// 50 states only: DC and NYC are separate location engines and are noted below the table.
const stateRows: StateRow[] = (statesData as {
  name: string;
  slug: string;
  abbr: string;
  hasStateTax: boolean;
  taxType: string;
}[])
  .filter(s => s.abbr !== "DC" && s.abbr !== "NYC")
  .map(s => {
    const f = takeHomeFigures(s.abbr as SupportedState, GROSS, STATUS);
    return {
      name: s.name,
      abbr: s.abbr,
      slug: s.slug,
      taxType: TAKE_HOME_STATE_COPY[s.abbr]?.taxLabel ?? s.taxType,
      hasStateTax: s.hasStateTax,
      net: f.netAnnual,
      biweekly: f.biweeklyNet,
      stateCost: f.stateIncomeTax + f.statePayrollPremiums,
      effectiveRate: f.effectiveTaxRate,
      rank: 0,
    };
  })
  .sort((a, b) => b.net - a.net || a.name.localeCompare(b.name))
  .map((row, index) => ({ ...row, rank: index + 1 }));

const best = stateRows[0];
const worst = stateRows[stateRows.length - 1];
const tiedBest = stateRows.filter(s => s.net === best.net);
const bestNames = tiedBest.map(s => s.name);
const spread = best.net - worst.net;
const noIncomeTax = stateRows.filter(s => !s.hasStateTax);
const avgNet = stateRows.reduce((sum, s) => sum + s.net, 0) / stateRows.length;

const faqs = [
  {
    q: "Which state has the highest take-home pay?",
    a: `On a ${usd0.format(GROSS)} salary for a single filer with no 401(k) or local taxes, ${bestNames.length > 1 ? `${bestNames.length} states tie for first` : `${best.name} ranks first`} at about ${usd0.format(best.net)} a year. The ranking is driven mainly by state income tax and state payroll premiums. Cost of living, sales tax, and property tax are not included, so a high paycheck does not automatically mean more disposable income.`,
  },
  {
    q: "Which states have no state income tax?",
    a: "Nine states do not tax wage income: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming. Washington still withholds Paid Leave and WA Cares premiums, and New Hampshire has no wage tax but taxes some investment income. The table shows the payroll effect, not the full tax picture.",
  },
  {
    q: "How is take-home pay calculated in this table?",
    a: `Each row uses the same ${usd0.format(GROSS)} gross salary, single filing status, no dependents, no 401(k), and no pre-tax benefits. Federal withholding uses the ${YEAR} IRS percentage method, FICA uses Social Security at 6.2% and Medicare at 1.45%, and state withholding uses each state's ${YEAR} payroll method. Local income taxes and city resident taxes are excluded except where the state engine includes them.`,
  },
  {
    q: "Why is New York City not in the 50-state table?",
    a: "New York City is a city, not a state, and it adds a resident income tax on top of New York State withholding. The New York row uses New York State only. For the city difference, use the New York paycheck calculator and select New York City resident; at $75,000 the city tax lowers annual take-home by roughly $2,600 compared with New York State alone.",
  },
  {
    q: "Does a higher salary always mean higher take-home pay?",
    a: "Yes in dollars, but not always in share. Progressive federal and state brackets take a larger percentage as income rises, so the share you keep tends to fall. A raise can also phase out credits or push you over a local tax threshold. The calculator shows both the dollar amount and the effective rate so you can see the difference.",
  },
  {
    q: "Why does my state's number differ from this table?",
    a: "The table uses one set of assumptions: single, no dependents, no 401(k), no health premium, no local tax, and a full year at one employer. Your paycheck may include a 401(k), health and dental premiums, an HSA, a local city tax, a different filing status, or a mid-year raise. Use the take-home pay calculator with your own inputs for a closer match.",
  },
];

export default function TakeHomeByStatePage() {
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: CANONICAL,
    description: DESCRIPTION,
    about: "Take-home pay comparison across the 50 U.S. states for the 2026 tax year",
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paycheckscalculator.org" },
      { "@type": "ListItem", position: 2, name: "Take-Home Pay by State", item: CANONICAL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} STATE COMPARISON</div>
        <h1>Take-Home Pay by State</h1>
        <div className="hero-intro">
          <p>
            The same {usd0.format(GROSS)} salary, run through all 50 state payroll systems. The table ranks states by
            annual take-home pay for a single filer with no 401(k), shows the biweekly check, and names the state income
            tax behind each result.
          </p>
        </div>
        <div className="trust-row">
          <span>All 50 states</span>
          <span>2026 withholding methods</span>
          <span>Same salary, same assumptions</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">THE 50-STATE TABLE</p>
        <h2>Take-Home Pay on {usd0.format(GROSS)} by State</h2>
        <section>
          <p>
            Ranked from highest to lowest annual take-home pay. Every state page is linked, so you can open the full
            calculator, the $80,000 worked example, and that state&apos;s tax rules. The state tax column shows the
            annual state income tax plus any state payroll premiums included in the engine; local city and county taxes
            are excluded.
          </p>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>State</th>
                  <th>2026 state income tax</th>
                  <th>Annual take-home</th>
                  <th>Biweekly</th>
                  <th>State tax + premiums</th>
                  <th>Effective total tax</th>
                </tr>
              </thead>
              <tbody>
                {stateRows.map(row => (
                  <tr key={row.abbr}>
                    <td>{row.rank}</td>
                    <td><a className="text-link" href={`/${row.slug}`}>{row.name}</a></td>
                    <td>{row.taxType}</td>
                    <td><strong>{usd0.format(row.net)}</strong></td>
                    <td>{usd0.format(row.biweekly)}</td>
                    <td>{row.stateCost === 0 ? "$0" : usd0.format(row.stateCost)}</td>
                    <td>{row.effectiveRate.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="bw-note">
            Single filer, {usd0.format(GROSS)} gross, no 401(k), no health premium, no dependents, full year with one
            employer. Federal + FICA are the same in every row; the differences are state income tax and state payroll
            premiums. Local taxes are excluded.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHAT THE TABLE SAYS</p>
        <h2>Highest and Lowest Take-Home Pay</h2>
        <section>
          <p>
            {bestNames.length > 1
              ? `${bestNames.join(", ")} tie for first at about ${usd0.format(best.net)} a year, or ${usd0.format(best.biweekly)} biweekly.`
              : `${best.name} tops the table at about ${usd0.format(best.net)} a year, or ${usd0.format(best.biweekly)} biweekly.`}{" "}
            {worst.name} sits at the bottom at about {usd0.format(worst.net)}, a spread of {usd0.format(spread)} a year
            — roughly {usd0.format(spread / 26)} per biweekly check on the same salary. The average across the 50 states
            is {usd0.format(avgNet)}.
          </p>
          <p>
            The gap is not only income tax. California, New Jersey, New York, and Washington add payroll premiums for
            SDI, TDI/FLI, Paid Family Leave, or WA Cares. Those lines are small next to income tax at $75,000, but they
            matter at the margin and they are easy to miss on a pay stub because they are labeled as insurance rather
            than tax.
          </p>
          <p>
            A high take-home figure is not the same as a high standard of living. Texas and Florida have no wage income
            tax but above-average property insurance, property tax, or sales tax in many metros. California and New York
            withhold more but also have higher wages in many occupations. Use the table to compare the paycheck, then
            weigh housing, sales tax, and benefits separately.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">NO-INCOME-TAX STATES</p>
        <h2>The Nine States With No Wage Income Tax</h2>
        <section>
          <p>
            {noIncomeTax.map(s => s.name).join(", ")} do not tax wage income. That does not mean their paychecks have no
            state line: Washington withholds Paid Leave and WA Cares, and Alaska withholds employee unemployment
            insurance. The other seven have no state payroll premium in this engine, so their state line is zero.
          </p>
          <p>
            New Hampshire is often grouped with the no-income-tax states, and it does not tax wages, but it has a
            separate interest-and-dividends tax history. For paycheck purposes, only the wage treatment matters, and the
            table reflects that.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW TO USE IT</p>
        <h2>From This Table to Your Own Number</h2>
        <section>
          <p>
            The table is a comparison, not a quote. Open your state page for the full calculator, then enter your filing
            status, 401(k) percentage, health premium, and any local tax rate. A 5% traditional 401(k) at $75,000 removes
            {usd0.format(3750)} from gross pay but also lowers federal and most state income tax, so take-home falls by
            less than {usd0.format(3750)}. A local tax such as Ohio municipal income tax or Maryland county tax can move
            the result by hundreds or thousands of dollars.
          </p>
          <p>
            If you are comparing two job offers in different states, keep salary and benefits constant and change only
            the state. Then compare the annual take-home figure, not the monthly check, because pay frequencies differ.
            The <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a> handles the
            state switch in one place.
          </p>
          <div className="tool-links">
            <a href="/take-home-pay-calculator"><b>Take-Home Pay Calculator</b><span>Your salary, state, status, 401(k) →</span></a>
            <a href="/net-pay-calculator"><b>Net Pay Definition</b><span>What net pay means and how it is calculated →</span></a>
            <a href="/state-paycheck-calculators"><b>All State Paycheck Calculators</b><span>52 location engines →</span></a>
            <a href="/methodology"><b>Methodology &amp; Sources</b><span>2026 federal and state sources →</span></a>
          </div>
        </section>
      </article>

      <div className="faq" id="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Take-Home Pay by State FAQ</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">METHOD</p>
        <h3>How the 50-state comparison is calculated</h3>
        <section>
          <p>
            Each row uses the same gross salary ({usd0.format(GROSS)}), single filing status, no dependents, no 401(k),
            and no pre-tax benefits. Federal withholding uses the 2026 IRS percentage method from{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p15t" target="_blank" rel="noopener noreferrer">Publication 15-T</a>;
            FICA uses Social Security at 6.2% up to {usd0.format(184500)} and Medicare at 1.45%. State withholding uses
            the published 2026 method for each state, including state payroll premiums where the engine models them.
            Local income taxes are excluded.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> this is a planning comparison, not tax advice. Your actual paycheck depends on
            your W-4, state certificate, benefits, employer payroll system, and local tax rate.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Withholding tables current for {YEAR}</small></p>
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}
