import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import StateIncomeTaxByStateCalculator from "../components/StateIncomeTaxByStateCalculator";
import {
  STATE_INCOME_TAX_EXAMPLE,
  STATE_INCOME_TAX_STATES,
  effectiveStateIncomeTaxRate,
  marginalStateIncomeTaxRate,
  stateIncomeTaxFor,
} from "../lib/stateIncomeTax50";

const YEAR = "2026";
const PATH = "/state-income-tax-calculator";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = "State Income Tax Calculator 2026 – All 50 States";
const DESCRIPTION =
  "Free 2026 state income tax calculator. Pick your state and enter income to see state tax, marginal rate, and effective rate, plus a 50-state rate table.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website" },
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const pct = (value: number) => `${value.toFixed(2)}%`;

export default function StateIncomeTaxCalculatorPage() {
  const tableRows = STATE_INCOME_TAX_STATES.map(state => {
    const tax = stateIncomeTaxFor(state.abbr, STATE_INCOME_TAX_EXAMPLE, "single");
    return {
      ...state,
      tax,
      effective: effectiveStateIncomeTaxRate(state.abbr, STATE_INCOME_TAX_EXAMPLE, "single"),
    };
  });
  const noTaxStates = STATE_INCOME_TAX_STATES.filter(state => !state.hasStateTax);
  const highest = tableRows.reduce((top, row) => (row.tax > top.tax ? row : top), tableRows[0]);
  const flatCount = STATE_INCOME_TAX_STATES.filter(state => state.taxType.startsWith("flat")).length;

  const caTax = stateIncomeTaxFor("CA", 75000, "single");
  const caMarginal = marginalStateIncomeTaxRate("CA", 75000, "single");
  const caEffective = effectiveStateIncomeTaxRate("CA", 75000, "single");

  const faqs = [
    {
      q: "How does this state income tax calculator work?",
      a: `Pick a state and enter your annual wages. The calculator applies that state's ${YEAR} income-tax formula, subtracts the state standard deduction or exemption where one applies, and returns three numbers: the state income tax, the marginal rate on your next dollar, and the effective rate as a share of gross income. It uses the same 2026 state engine as the state paycheck calculators on this site.`,
    },
    {
      q: "How much state income tax is owed on $75,000?",
      a: `For a single filer with no dependents or local tax, the answer ranges from $0 in the nine states with no wage income tax to ${usd2.format(highest.tax)} in ${highest.name}, the highest in this 50-state table. California is ${usd2.format(caTax)}, New York is ${usd2.format(stateIncomeTaxFor("NY", 75000, "single"))}, and Illinois is ${usd2.format(stateIncomeTaxFor("IL", 75000, "single"))}. The state you live in matters more than the federal bracket for this part of the bill.`,
    },
    {
      q: "What is the difference between a marginal and an effective state tax rate?",
      a: `The marginal rate is the rate on the next dollar of income. The effective rate is total state tax divided by total income. In California at $75,000, the marginal rate is ${pct(caMarginal)} but the effective rate is only ${pct(caEffective)} because the standard deduction and the lower brackets shield the first part of the income. A raise is taxed at the marginal rate, not the effective rate.`,
    },
    {
      q: "Which states have no income tax?",
      a: `Nine states do not tax wage income: ${noTaxStates.map(state => state.name).join(", ")}. Washington and New Hampshire need a footnote: Washington taxes some capital gains and charges Paid Leave and WA Cares premiums, while New Hampshire has no wage tax but has taxed some investment income. None of the nine withholds a state income tax from a regular paycheck.`,
    },
    {
      q: "Is state income tax deductible on my federal return?",
      a: "State and local income taxes can be deducted on Schedule A if you itemize, along with property taxes, subject to the SALT cap. Most filers take the federal standard deduction instead, in which case the state tax does not lower federal taxable income. The calculator shows the state bill before any federal deduction.",
    },
    {
      q: "Do I pay state income tax where I live or where I work?",
      a: "Most employees pay the state where they work through payroll withholding, and then settle up with their resident state at filing. Reciprocal agreements between some neighboring states simplify this, and remote work has made the rules harder to apply. If you live in one state and work in another, check both states' withholding instructions; this calculator models one state at a time.",
    },
    {
      q: "Does this calculator include Social Security and Medicare?",
      a: "No. Social Security at 6.2% and Medicare at 1.45% are federal payroll taxes (FICA), not state income tax. This page estimates only the state income-tax layer. Use the take-home pay calculator or a state paycheck calculator to see federal income tax, FICA, state tax, and payroll premiums together.",
    },
    {
      q: "Why is the calculator different from my paycheck?",
      a: "The calculator assumes a full year at one wage level, no dependents, no itemized deductions, and no local tax. A real paycheck also reflects your state withholding form and allowances, pre-tax benefits such as a 401(k) or HSA, supplemental pay withheld at a flat rate, mid-year raises, and city or county taxes. Those differences usually explain a gap of a few hundred dollars.",
    },
    {
      q: "Does it include city or county income tax?",
      a: "No. Local income taxes are separate from the state layer. Maryland counties, Ohio municipalities and school districts, Pennsylvania local earned-income taxes, Indiana counties, Michigan cities such as Detroit, and New York City all add their own tax. The 50-state table compares state income tax only.",
    },
    {
      q: "Is this 2026 state income tax calculator accurate?",
      a: `It is an estimate built from each state's ${YEAR} withholding formula and rate schedule. It is designed for planning and comparison, not for filing a return. Rates, brackets, and credits change, and your own deductions can move the answer. Confirm the final figure with your state revenue department or a tax professional.`,
    },
  ];

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "State Income Tax Calculator",
    url: CANONICAL,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: DESCRIPTION,
    featureList: [
      "State income tax estimate for all 50 states",
      "Marginal rate and effective rate",
      "2026 state income tax rate table",
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(faq => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paycheckscalculator.org" },
      { "@type": "ListItem", position: 2, name: "State Income Tax Calculator", item: CANONICAL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} STATE INCOME TAX CALCULATOR</div>
        <h1>State Income Tax <em>Calculator</em></h1>
        <div className="hero-intro">
          <p>
            Choose your state and enter your annual income to see the state income tax, the marginal rate on your
            next dollar, and the effective rate as a share of gross pay. The table below compares all 50 states.
          </p>
        </div>
        <StateIncomeTaxByStateCalculator />
        <div className="trust-row">
          <span>2026 state formulas</span>
          <span>All 50 states</span>
          <span>No sign-up required</span>
        </div>
        <div className="hero-more">
          <p>
            Want the full paycheck instead of the state layer? The{" "}
            <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a> adds federal income
            tax, FICA, and pre-tax deductions.
          </p>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">HOW IT WORKS</p>
        <h2>What the State Income Tax Calculator Answers</h2>
        <section>
          <p>
            A state income tax calculator answers a narrower question than a paycheck calculator: how much does the
            state where you live or work take from a year of wages, and at what rate? The answer is not one number.
            It depends on the state&apos;s tax base, its standard deduction or personal exemption, its rate schedule,
            and your filing status.
          </p>
          <p>
            The calculator starts with annual gross wages, applies the state&apos;s {YEAR} formula, and returns a
            dollar amount plus two rates. The <strong>marginal rate</strong> is what the next dollar of wages costs.
            The <strong>effective rate</strong> is total state tax divided by gross income. Both are useful, but they
            answer different questions: the marginal rate matters for a raise or a bonus, while the effective rate
            tells you what share of your pay the state actually takes.
          </p>
          <p>
            This page estimates state income tax only. It does not subtract federal income tax, Social Security,
            Medicare, pre-tax benefits, or local income tax. For a full paycheck, use the{" "}
            <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a> or a{" "}
            <a className="text-link" href="/state-paycheck-calculators">state paycheck calculator</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">TWO LEVELS</p>
        <h2>State and Federal Income Tax: Two Separate Calculations</h2>
        <section>
          <p>
            Most paychecks run two income-tax calculations, not one. Federal income tax is set by the IRS and
            withheld under the percentage method on your Form W-4. State income tax is set by the state and withheld
            under that state&apos;s own form and tables. They are not two rates applied to the same taxable wage
            number: each level starts from a different base and has its own brackets, credits, and filing-status
            rules.
          </p>
          <div className="table-wrap">
            <table aria-label="Federal and state income tax compared">
              <thead>
                <tr>
                  <th>Layer</th>
                  <th>Who sets it</th>
                  <th>Taxable income starts from</th>
                  <th>{YEAR} rates</th>
                  <th>Withheld on</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Federal income tax</strong></td>
                  <td>IRS</td>
                  <td>Gross wages minus the federal standard deduction and pre-tax benefits</td>
                  <td>10% to 37%</td>
                  <td>Form W-4</td>
                </tr>
                <tr>
                  <td><strong>State income tax</strong></td>
                  <td>State revenue department</td>
                  <td>Gross wages minus the state deduction or exemption, where one applies</td>
                  <td>0% to 13.3%</td>
                  <td>State withholding form (W-4 equivalent)</td>
                </tr>
                <tr>
                  <td><strong>FICA</strong></td>
                  <td>Federal</td>
                  <td>Gross wages, with a Social Security wage base</td>
                  <td>6.2% + 1.45%</td>
                  <td>Payroll, not an income tax</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The gap between the two bases is why a raise can change one level without changing the other. A
            $75,000 single filer in California, for example, owes about {usd2.format(caTax)} of state income tax
            (an effective {pct(caEffective)} rate) while federal income tax is calculated separately after the
            federal standard deduction. The same salary in Texas has no state income tax line at all, but the
            federal calculation is unchanged. Read more about the paycheck-level split on{" "}
            <a className="text-link" href="/paycheck-taxes">how much tax is deducted from a paycheck</a>.
          </p>
          <p>
            Some states also allow a subtraction for federal income tax or start from federal taxable income.
            Others, such as Pennsylvania and the Illinois payroll formula, have no standard deduction at all. That
            is why the state effective rate can be higher or lower than the state&apos;s headline top rate.</p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">MARGINAL VS EFFECTIVE</p>
        <h2>Marginal Rate vs Effective Rate</h2>
        <section>
          <p>
            In a graduated state, only the income above each threshold is taxed at the higher rate. California is
            the clearest example. At $75,000 of single wages, the calculator returns {usd2.format(caTax)} of state
            income tax, a {pct(caMarginal)} marginal rate, and a {pct(caEffective)} effective rate. The two numbers
            are far apart because the first dollars are taxed at 1%, 2%, 4%, and 6.6%, and the standard deduction
            removes $5,706 before any bracket applies.
          </p>
          <p>
            A flat-tax state collapses that gap. Illinois taxes wages at 4.95%, so a filer with no allowances sees
            the same marginal and effective rate at almost every income level. Arizona&apos;s 2.5% flat tax and
            Pennsylvania&apos;s 3.07% flat tax work the same way: one rate, no bracket climb.
          </p>
          <p>
            Use the marginal rate when you are deciding whether a raise, a bonus, or an extra shift is worth it.
            Use the effective rate when you are comparing a job offer in two states or budgeting for the year. A
            state with a high top rate can still have a moderate effective rate at a middle income, and a state
            with a low flat rate can take a larger share at a low income because it offers no deduction.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">RATE STRUCTURES</p>
        <h2>Flat vs Graduated State Income Taxes</h2>
        <section>
          <p>
            {flatCount} of the 50 states in this calculator use a single flat rate on wages. The rest use a
            graduated schedule with two or more brackets, or no wage income tax at all. A flat rate is easier to
            estimate: multiply state taxable wages by the rate. A graduated schedule requires the bracket table,
            which is why the calculator does the work for you.
          </p>
          <div className="table-wrap">
            <table aria-label="Examples of flat and graduated state income taxes">
              <thead>
                <tr>
                  <th>Structure</th>
                  <th>States in this table</th>
                  <th>What it means for your estimate</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Flat</td>
                  <td>Arizona 2.5%, Colorado 4.4%, Georgia 4.99%, Idaho 5.8%, Illinois 4.95%, Indiana 3.05%, Iowa 3.8%, Kentucky 4%, Massachusetts 5%, Michigan 4.25%, Mississippi 4%, North Carolina 4.09%, Pennsylvania 3.07%, Utah 4.45%</td>
                  <td>One rate on state taxable wages; the marginal and effective rates are usually the same.</td>
                </tr>
                <tr>
                  <td>Graduated</td>
                  <td>California 1%–13.3%, New York 4%–10.9%, New Jersey 1.4%–10.75%, Minnesota 5.35%–9.85%, Oregon 4.75%–9.9%, Hawaii 1.4%–11%</td>
                  <td>Each bracket applies only to the income inside it; the marginal rate is above the effective rate.</td>
                </tr>
                <tr>
                  <td>No wage tax</td>
                  <td>{noTaxStates.map(state => state.name).join(", ")}</td>
                  <td>State income tax is $0; federal income tax and FICA still apply.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            A flat rate does not always mean a simple bill. Indiana adds county tax, Maryland adds county tax,
            Ohio adds municipal and school-district tax, and Michigan allows a city tax such as Detroit&apos;s.
            Those local layers sit outside this state-only calculator and are noted below.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">NO-TAX STATES</p>
        <h2>States With No Income Tax</h2>
        <section>
          <p>
            Nine states do not tax wage income: {noTaxStates.map(state => state.name).join(", ")}. On a $75,000
            salary, that difference is worth {usd2.format(caTax)} a year compared with California in this table,
            before local taxes and cost of living. It is not the same as a $3,220 raise, because housing, sales tax,
            and property tax can be higher in a no-income-tax state.
          </p>
          <p>
            Two of the nine are not pure no-tax states for every purpose. Washington has no tax on wages, but it
            taxes some long-term capital gains and withholds Paid Leave and WA Cares premiums. New Hampshire has no
            tax on wages, but it has taxed some interest and dividend income. The calculator treats both as $0 for
            wage income, which is the right answer for a paycheck.
          </p>
          <p>
            If you are comparing an offer in Texas or Florida with one in California or New York, start with the{" "}
            <a className="text-link" href="/take-home-pay-by-state">take-home pay by state comparison</a>. It ranks
            all 50 states on the same salary and shows the state tax line, while this page lets you change the
            income and see the state-only rate.
          </p>
        </section>
      </article>

      <article className="long-seo" id="state-rates">
        <p className="kicker">BY STATE</p>
        <h2>State Income Tax Rates {YEAR} (All 50 States)</h2>
        <section>
          <p>
            The table runs a single filer with {usd.format(STATE_INCOME_TAX_EXAMPLE)} of annual wages, no
            dependents, no itemized deductions, and no local tax through each state&apos;s {YEAR} formula. The
            &quot;Tax on $75,000&quot; column is state income tax only; the effective rate is that tax divided by
            gross wages. Payroll premiums such as SDI, TDI, FLI, Paid Leave, and WA Cares are excluded.
          </p>
          <div className="table-wrap">
            <table aria-label="2026 state income tax rates and tax on $75,000 by state">
              <thead>
                <tr>
                  <th>State</th>
                  <th>{YEAR} income tax</th>
                  <th>Tax on {usd.format(STATE_INCOME_TAX_EXAMPLE)}</th>
                  <th>Effective rate</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map(row => (
                  <tr key={row.abbr}>
                    <td><a className="text-link" href={`/${row.slug}`}>{row.name}</a></td>
                    <td>{row.hasStateTax ? row.taxType : "No wage income tax"}</td>
                    <td>{row.tax === 0 ? "$0" : usd.format(Math.round(row.tax))}</td>
                    <td>{pct(row.effective)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            Rates and brackets come from each state&apos;s {YEAR} revenue-department withholding instructions and
            are rounded for display. State tax law changes, and local taxes are not included. Confirm the figure
            with the state before relying on it for a filing or a payroll decision.
          </p>
          <p>
            For a state-specific walkthrough, open the dedicated pages for{" "}
            <a className="text-link" href="/illinois-income-tax-calculator">Illinois</a>,{" "}
            <a className="text-link" href="/pennsylvania-income-tax-calculator">Pennsylvania</a>,{" "}
            <a className="text-link" href="/georgia-income-tax-calculator">Georgia</a>,{" "}
            <a className="text-link" href="/new-jersey-income-tax-calculator">New Jersey</a>,{" "}
            <a className="text-link" href="/connecticut-income-tax-calculator">Connecticut</a>,{" "}
            <a className="text-link" href="/utah-income-tax-calculator">Utah</a>,{" "}
            <a className="text-link" href="/tennessee-income-tax-calculator">Tennessee</a>, or{" "}
            <a className="text-link" href="/florida-state-tax-calculator">Florida</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">LOCAL TAX</p>
        <h2>Local Income Taxes the State Table Leaves Out</h2>
        <section>
          <p>
            The 50-state table compares the state layer only, because local income taxes vary by city, county, and
            sometimes school district. Maryland&apos;s counties impose a local income tax on top of the state
            schedule. Ohio municipalities and school districts levy their own rates. Pennsylvania&apos;s local
            earned-income tax is collected by municipalities and school districts. Indiana counties add a local
            option. Michigan allows a city income tax, and New York City residents pay a city tax on top of New York
            State.
          </p>
          <p>
            If you work or live in one of those places, add the local rate to the state estimate. The state paycheck
            calculators accept a local rate where the engine supports it, and the{" "}
            <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a> shows the combined
            effect on net pay.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">USING THE NUMBER</p>
        <h2>What to Do With Your State Tax Estimate</h2>
        <section>
          <p>
            A state income tax estimate is useful for three decisions: comparing job offers in different states,
            checking whether your paycheck withholding is on track, and planning for a balance due. If the
            calculator says you owe {usd2.format(caTax)} of California tax on $75,000 and your pay stub is
            withholding less than that over the year, you may want to adjust your state withholding form rather
            than wait for a surprise in April.
          </p>
          <p>
            The estimate is annual. Your employer withholds a slice of it from each paycheck, so a mid-year job
            change, a bonus, or a move changes the amount actually withheld even when the annual rate stays the
            same. For quarterly payments and safe-harbor rules, use the{" "}
            <a className="text-link" href="/estimated-tax-calculator">estimated tax calculator</a>. For the full
            gross-to-net picture, use the <a className="text-link" href="/net-pay-calculator">net pay calculator</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">METHODOLOGY</p>
        <h2>Where These State Tax Numbers Come From</h2>
        <section>
          <p>
            The calculator uses the same source-backed {YEAR} state withholding and income-tax formulas as the
            state paycheck calculators on this site. Each state&apos;s revenue department publishes the brackets,
            standard deduction, exemptions, and withholding steps; the engine applies them to annual wages. The
            state table is computed from that engine, not typed by hand, so the calculator and the table always
            agree.
          </p>
          <p>
            The model assumes a full year at one wage level, no dependents, no itemized deductions, and no local
            tax. It is an estimate for planning, not a filed return. Read the{" "}
            <a className="text-link" href="/methodology">methodology and sources</a> for the federal side, or open a{" "}
            <a className="text-link" href="/state-paycheck-calculators">state paycheck calculator</a> to see the
            same math per pay period.
          </p>
        </section>
      </article>

      <section className="faq">
        <p className="kicker">COMMON QUESTIONS</p>
        <h2>State Income Tax Calculator FAQ</h2>
        {faqs.map(faq => (
          <details key={faq.q}>
            <summary>{faq.q}<span>+</span></summary>
            <p>{faq.a}</p>
          </details>
        ))}
      </section>

      <SiteFooter />
    </main>
  );
}
