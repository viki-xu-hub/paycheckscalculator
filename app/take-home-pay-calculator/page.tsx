import type { Metadata } from "next";
import PaycheckCalculator from "../components/PaycheckCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { calculatePaycheck, type PayFrequency, type SupportedState } from "../lib/payroll";
import { takeHomeFigures, usd0, usd2 } from "../lib/takeHomePay";

const YEAR = "2026";
const PATH = "/take-home-pay-calculator";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `Take-Home Pay Calculator ${YEAR} – After-Tax Pay by State`;
const DESCRIPTION = `Free ${YEAR} take-home pay calculator: enter salary or hourly rate, choose state, filing status and 401(k), and see net pay per year, month, biweekly and week.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website" },
};

const BASE_SALARY = 75000;
const STATUS = "single" as const;

const periodNote: { key: "annual" | PayFrequency; label: string; checks: number }[] = [
  { key: "annual", label: "Annual", checks: 1 },
  { key: "monthly", label: "Monthly", checks: 12 },
  { key: "semimonthly", label: "Semimonthly", checks: 24 },
  { key: "biweekly", label: "Biweekly", checks: 26 },
  { key: "weekly", label: "Weekly", checks: 52 },
];

const baseAnnual = calculatePaycheck({ grossAnnual: BASE_SALARY, frequency: "biweekly", status: STATUS, state: "TX" });
const periodRows = periodNote.map(p => {
  if (p.key === "annual") {
    return { ...p, gross: BASE_SALARY, federal: baseAnnual.federal, fica: baseAnnual.socialSecurity + baseAnnual.medicare, state: 0, net: baseAnnual.netAnnual };
  }
  const r = calculatePaycheck({ grossAnnual: BASE_SALARY, frequency: p.key, status: STATUS, state: "TX" });
  return {
    ...p,
    gross: r.grossAnnual / r.periods,
    federal: r.federal / r.periods,
    fica: (r.socialSecurity + r.medicare) / r.periods,
    state: 0,
    net: r.netAnnual / r.periods,
  };
});
const NET_HOURLY = baseAnnual.netAnnual / 2080;
const GROSS_HOURLY = BASE_SALARY / 2080;

const SALARIES = [50000, 75000, 100000, 150000];
const SALARY_STATES: { code: SupportedState; name: string }[] = [
  { code: "TX", name: "Texas (no state tax)" },
  { code: "CA", name: "California" },
  { code: "NY", name: "New York" },
  { code: "NYC", name: "New York City" },
  { code: "IL", name: "Illinois" },
];
const salaryRows = SALARIES.map(salary => {
  const tx = takeHomeFigures("TX", salary);
  return {
    salary,
    federal: tx.federal,
    fica: tx.fica,
    net: tx.netAnnual,
    netMonthly: tx.monthlyNet,
    netBiweekly: tx.biweeklyNet,
    netWeekly: tx.weeklyNet,
    keepRate: (tx.netAnnual / salary) * 100,
    byState: SALARY_STATES.map(st => ({ ...st, net: takeHomeFigures(st.code, salary).netAnnual })),
  };
});

// A compact, link-rich block for the ten state pages that carry the full $80k worked example.
const FEATURED_STATES: { code: SupportedState; name: string; slug: string; tax: string }[] = [
  { code: "NC", name: "North Carolina", slug: "north-carolina-paycheck-calculator", tax: "4.09% flat" },
  { code: "NJ", name: "New Jersey", slug: "new-jersey-paycheck-calculator", tax: "1.4%–10.75% + TDI/FLI" },
  { code: "CA", name: "California", slug: "california-paycheck-calculator", tax: "1%–13.3% + SDI" },
  { code: "NY", name: "New York", slug: "new-york-paycheck-calculator", tax: "4%–10.9% + NYC" },
  { code: "TX", name: "Texas", slug: "texas-paycheck-calculator", tax: "No income tax" },
  { code: "FL", name: "Florida", slug: "florida-paycheck-calculator", tax: "No income tax" },
  { code: "IL", name: "Illinois", slug: "illinois-paycheck-calculator", tax: "4.95% flat" },
  { code: "GA", name: "Georgia", slug: "georgia-paycheck-calculator", tax: "4.99% flat" },
  { code: "WA", name: "Washington", slug: "washington-paycheck-calculator", tax: "No income tax + premiums" },
  { code: "OH", name: "Ohio", slug: "ohio-paycheck-calculator", tax: "1.6%–3.4% + local" },
];
const featuredRows = FEATURED_STATES.map(st => ({ ...st, figures: takeHomeFigures(st.code, 80000) }));

const faqs = [
  {
    q: "How do I calculate my take-home pay?",
    a: "Start with gross pay for the period, subtract pre-tax deductions such as a traditional 401(k) or health insurance, then subtract federal income tax, Social Security at 6.2%, Medicare at 1.45%, and state or local income tax. The result is take-home pay. The calculator above does the same calculation and shows every line, annualised and per paycheck.",
  },
  {
    q: "What is take-home pay?",
    a: "Take-home pay is the amount that actually reaches your bank account after taxes and deductions. It is also called net pay. Gross pay is what you earn before deductions; take-home pay is what is left. A $75,000 salary does not deposit $6,250 a month into an account, because federal tax, FICA, state tax, and any benefits are withheld first.",
  },
  {
    q: "Is take-home pay gross or net?",
    a: "Take-home pay is net, not gross. Gross pay is the salary or hourly wage before withholding. Take-home pay is net of federal income tax, FICA, state and local tax, and the benefit deductions you elected. If someone asks whether $75,000 is your take-home, the answer is no unless they mean gross salary — the net figure is lower.",
  },
  {
    q: "Does take-home pay include 401(k) contributions?",
    a: "No. A traditional 401(k) contribution is withheld from gross pay before income tax, so it lowers take-home pay. It also lowers federal and most state income tax, so take-home falls by less than the contribution. A Roth 401(k) is after-tax, so it lowers take-home pay dollar for dollar without reducing current income tax.",
  },
  {
    q: "How much is take-home pay on $75,000?",
    a: `For a single filer with no 401(k) and no state income tax, about ${usd0.format(takeHomeFigures("TX", 75000).netAnnual)} a year, ${usd0.format(takeHomeFigures("TX", 75000).monthlyNet)} a month, or ${usd0.format(takeHomeFigures("TX", 75000).biweeklyNet)} biweekly. In California the same salary nets about ${usd0.format(takeHomeFigures("CA", 75000).netAnnual)}; in New York City about ${usd0.format(takeHomeFigures("NYC", 75000).netAnnual)}. State tax is the main reason the answers differ.`,
  },
  {
    q: "Why is my take-home pay lower than the calculator?",
    a: "The calculator assumes a single filer with no dependents, no 401(k), and no health-insurance premium unless you enter them. If your employer withholds for health, dental, vision, HSA, FSA, a pension, union dues, or a garnishment, your net pay will be lower. An old W-4, a mid-year raise, or a bonus taxed at the supplemental rate can also create a difference.",
  },
  {
    q: "How does my state affect take-home pay?",
    a: "State income tax is the largest geographic variable. Nine states have no wage income tax, while California, New York, and New Jersey have graduated rates that reach into the double digits at higher incomes. Some states also withhold disability, paid-leave, or long-term-care premiums. Use the state selector above, or compare all 50 states on the take-home pay by state page.",
  },
  {
    q: "How do I calculate take-home pay from an hourly wage?",
    a: "Switch the calculator to hourly rate, enter your rate, regular hours per week, overtime hours, and paid weeks per year. The tool annualises the result and applies the same federal, FICA, and state withholding rules. A $30 hourly rate at 40 hours and 52 weeks is $62,400 a year before overtime; the calculator shows the net figure per hour, week, biweekly check, month, and year.",
  },
  {
    q: "Is take-home pay the same as taxable income?",
    a: "No. Take-home pay is a cash figure after withholding and deductions. Taxable income is the amount a tax return actually taxes after adjustments, the standard or itemized deduction, and other subtractions. A 401(k) contribution lowers both, but health-insurance premiums can lower take-home pay without changing federal taxable income.",
  },
  {
    q: "Why is a biweekly check bigger than a semimonthly check?",
    a: "Biweekly payroll pays 26 checks a year; semimonthly payroll pays 24. The annual salary is the same, so each biweekly check is smaller than a semimonthly check, not larger. Two months a year have three biweekly paydays, which is why biweekly budgeting needs a cushion. The period table above shows the gross and net amount for each schedule at $75,000.",
  },
];

export default function TakeHomePayCalculatorPage() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Take-Home Pay Calculator",
    url: CANONICAL,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: DESCRIPTION,
    featureList: "Annual salary or hourly rate, state selection, filing status, 401(k), federal and state withholding, net pay by year, month, biweekly and week.",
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
      { "@type": "ListItem", position: 2, name: "Take-Home Pay Calculator", item: CANONICAL },
    ],
  };
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: CANONICAL,
    about: "Take-home pay after federal tax, FICA, state tax and pre-tax deductions",
    description: DESCRIPTION,
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} TAKE-HOME PAY CALCULATOR</div>
        <h1>Take-Home Pay Calculator</h1>
        <div className="hero-intro">
          <p>
            Enter annual salary or hourly rate, choose your state, filing status, and 401(k), and see what actually
            lands in your account. The calculator returns net pay per year, month, biweekly check, and week, with every
            federal, FICA, and state line shown separately.
          </p>
        </div>
        <PaycheckCalculator
          defaultState="TX"
          defaultSalary={75000}
          defaultRetirement={5}
          defaultPreTax={0}
          showModeToggle
          resultsFirst
        />
        <div className="hero-more">
          <p>
            The default is a $75,000 salary, single filer, 5% traditional 401(k), and Texas — a useful baseline because
            Texas has no state income tax. Change the state to see how California, New York, New Jersey, or Illinois
            withholding changes the answer, or switch to hourly rate to start from an hourly wage.
          </p>
        </div>
        <div className="trust-row">
          <span>IRS 2026 percentage method</span>
          <span>All 50 states + DC + NYC</span>
          <span>Salary or hourly</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">PAY PERIOD CONVERSION</p>
        <h2>$75,000 a Year: Take-Home Pay by Pay Period</h2>
        <section>
          <p>
            A $75,000 salary is {usd2.format(BASE_SALARY / 12)} a month, {usd2.format(BASE_SALARY / 26)} biweekly, and{" "}
            {usd2.format(BASE_SALARY / 52)} weekly before tax. After federal income tax and FICA — and with no state
            income tax in Texas — the net figures are below. Use this table to convert an annual salary into the amount
            you can budget for each pay period.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Pay period</th>
                  <th>Checks / year</th>
                  <th>Gross per check</th>
                  <th>Federal</th>
                  <th>FICA</th>
                  <th>State tax</th>
                  <th>Take-home per check</th>
                  <th>Take-home per year</th>
                </tr>
              </thead>
              <tbody>
                {periodRows.map(row => (
                  <tr key={row.key}>
                    <td>{row.label}</td>
                    <td>{row.checks}</td>
                    <td>{usd2.format(row.gross)}</td>
                    <td>−{usd2.format(row.federal)}</td>
                    <td>−{usd2.format(row.fica)}</td>
                    <td>{row.state === 0 ? "$0.00" : `−${usd2.format(row.state)}`}</td>
                    <td><strong>{usd2.format(row.net)}</strong></td>
                    <td>{usd2.format(row.key === "annual" ? row.net : row.net * row.checks)}</td>
                  </tr>
                ))}
                <tr>
                  <td>Hourly equivalent</td>
                  <td>2,080 hours</td>
                  <td>{usd2.format(GROSS_HOURLY)}</td>
                  <td>—</td>
                  <td>—</td>
                  <td>$0.00</td>
                  <td><strong>{usd2.format(NET_HOURLY)}</strong></td>
                  <td>{usd2.format(baseAnnual.netAnnual)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="bw-note">
            Single filer, no dependents, no 401(k) or other pre-tax deductions, Texas. Federal withholding follows the
            2026 IRS percentage method; FICA is Social Security at 6.2% and Medicare at 1.45%. A 401(k) or health
            premium would lower these net figures.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">TAKE-HOME BY SALARY</p>
        <h2>$50k, $75k, $100k, and $150k Take-Home Pay</h2>
        <section>
          <p>
            The same calculation at four common salary levels, again for a single filer with no pre-tax deductions and
            no state income tax. The effective rate is the share of gross pay lost to federal income tax and FICA — not
            the marginal bracket.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Gross salary</th>
                  <th>Federal income tax</th>
                  <th>FICA</th>
                  <th>Take-home / year</th>
                  <th>Monthly</th>
                  <th>Biweekly</th>
                  <th>Weekly</th>
                  <th>Take-home %</th>
                </tr>
              </thead>
              <tbody>
                {salaryRows.map(row => (
                  <tr key={row.salary}>
                    <td><a className="text-link" href={`/salary/${row.salary}-after-tax-calculator`}>{usd0.format(row.salary)}</a></td>
                    <td>−{usd0.format(row.federal)}</td>
                    <td>−{usd0.format(row.fica)}</td>
                    <td><strong>{usd0.format(row.net)}</strong></td>
                    <td>{usd0.format(row.netMonthly)}</td>
                    <td>{usd0.format(row.netBiweekly)}</td>
                    <td>{usd0.format(row.netWeekly)}</td>
                    <td>{row.keepRate.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The share you keep falls as salary rises: about {salaryRows[0].keepRate.toFixed(0)}% at $50,000 versus{" "}
            {salaryRows[3].keepRate.toFixed(0)}% at $150,000. That is how progressive federal brackets work. The next
            table shows how much state tax moves the same four salaries.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">STATE DIFFERENCE</p>
        <h2>The Same Salary in Five States</h2>
        <section>
          <p>
            Annual take-home pay for the same four salaries, single filer, no 401(k): Texas, California, New York State,
            New York City, and Illinois. Texas has no state income tax; California and New York have graduated rates;
            New York City adds resident tax; Illinois has a flat 4.95% rate.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Gross salary</th>
                  {SALARY_STATES.map(st => <th key={st.code}>{st.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {salaryRows.map(row => (
                  <tr key={row.salary}>
                    <td>{usd0.format(row.salary)}</td>
                    {row.byState.map(st => <td key={st.code}>{usd0.format(st.net)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            At $75,000 the spread between Texas and New York City is{" "}
            {usd0.format(takeHomeFigures("TX", 75000).netAnnual - takeHomeFigures("NYC", 75000).netAnnual)} a year, or
            about{" "}
            {usd0.format((takeHomeFigures("TX", 75000).netAnnual - takeHomeFigures("NYC", 75000).netAnnual) / 26)} per
            biweekly check. The full 50-state ranking is on the{" "}
            <a className="text-link" href="/take-home-pay-by-state">take-home pay by state</a> page.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHAT IS IT</p>
        <h2>What Is Take-Home Pay?</h2>
        <section>
          <p>
            <strong>Take-home pay is the money left after every tax and deduction is withheld from gross pay.</strong> It
            is the amount deposited into your bank account, and it is the same number a pay stub calls net pay. Gross pay
            is what you earn; take-home pay is what you can spend.
          </p>
          <p>
            The gap between the two is not one tax. A paycheck can contain federal income tax, Social Security, Medicare,
            state income tax, local income tax, state disability or paid-leave premiums, a traditional 401(k)
            contribution, health and dental premiums, an HSA or FSA contribution, and after-tax items such as Roth
            401(k), union dues, or a garnishment. Each line has its own rule, which is why two people on the same salary
            can take home very different amounts.
          </p>
          <p>
            Take-home pay is also not taxable income. Taxable income is what remains after adjustments and the standard
            or itemized deduction on a tax return. A 401(k) contribution lowers both take-home pay and taxable income; a
            health-insurance premium lowers take-home pay but generally does not change federal taxable income. Keep the
            three numbers separate when you budget or compare job offers. The{" "}
            <a className="text-link" href="/net-pay-calculator">net pay definition</a> page goes deeper on the vocabulary.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW TO CALCULATE</p>
        <h2>How to Calculate Take-Home Pay</h2>
        <section>
          <p>
            <strong>Take-home pay = gross pay − pre-tax deductions − federal income tax − FICA − state and local income
            tax − after-tax deductions.</strong> Payroll applies the steps in that order because pre-tax deductions change
            how much income tax is owed.
          </p>
          <ol>
            <li><strong>Start with gross pay for the period.</strong> Annual salary divided by the number of checks, or hourly rate times regular hours plus overtime at 1.5×.</li>
            <li><strong>Subtract pre-tax deductions.</strong> Traditional 401(k) or 403(b), health, dental, and vision premiums, HSA and FSA contributions.</li>
            <li><strong>Calculate federal income tax.</strong> Use the 2026 IRS percentage method and the filing status and credits on your W-4.</li>
            <li><strong>Subtract FICA.</strong> Social Security at 6.2% up to the {usd0.format(184500)} wage base, and Medicare at 1.45%, plus 0.9% on wages above {usd0.format(200000)}.</li>
            <li><strong>Subtract state and local income tax.</strong> Rates range from zero in nine states to more than 10% at the top of some graduated schedules. Some cities add their own.</li>
            <li><strong>Subtract after-tax deductions.</strong> Roth 401(k), union dues, garnishments, and charitable payroll gifts.</li>
          </ol>
          <p>
            A worked $75,000 example in Texas: gross pay is {usd0.format(75000)} a year. Federal income tax is{" "}
            {usd0.format(takeHomeFigures("TX", 75000).federal)}, FICA is {usd0.format(takeHomeFigures("TX", 75000).fica)},
            and there is no state income tax, leaving {usd0.format(takeHomeFigures("TX", 75000).netAnnual)}. A 5%
            traditional 401(k) would remove {usd0.format(3750)} from gross pay but also lower federal taxable wages, so
            net pay would fall by less than {usd0.format(3750)}.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">STATE PAGES</p>
        <h2>Take-Home Pay by State</h2>
        <section>
          <p>
            Each state page carries its own 2026 withholding rules and a worked $80,000 example with annual, monthly,
            and biweekly net pay. The ten pages below are the first group with the full tax-line breakdown.
          </p>
          <div className="tool-links">
            {featuredRows.map(st => (
              <a key={st.code} href={`/${st.slug}`}>
                <b>{st.name} Paycheck Calculator</b>
                <span>{st.tax} · {usd0.format(st.figures.netAnnual)} net on $80k →</span>
              </a>
            ))}
            <a href="/take-home-pay-by-state">
              <b>All 50 States →</b>
              <span>One table, ranked by take-home pay</span>
            </a>
          </div>
        </section>
      </article>

      <div className="faq" id="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Take-Home Pay Calculator FAQ</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">METHOD</p>
        <h3>How the take-home figures are calculated</h3>
        <section>
          <p>
            Federal withholding uses the 2026 annual percentage method from{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p15t" target="_blank" rel="noopener noreferrer">IRS Publication 15-T</a>{" "}
            with a 2026 Form W-4, Step 2 unchecked and no credits. Social Security and Medicare follow{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p15" target="_blank" rel="noopener noreferrer">IRS Publication 15 (Circular E)</a>,
            including the {usd0.format(184500)} Social Security wage base. State withholding follows each state&apos;s
            published 2026 method; the full source list is on the{" "}
            <a className="text-link" href="/methodology">methodology page</a>.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> take-home pay is an estimate, not a pay stub. Actual withholding depends on your
            employer&apos;s payroll system, your W-4 and state certificate, benefit elections, and year-to-date wage
            caps. Local taxes are included only when you enter a rate.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Withholding tables current for {YEAR}</small></p>
        </div>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED TOOLS</p>
        <h3>More pay calculators</h3>
        <section>
          <div className="tool-links">
            <a href="/"><b>Paycheck Calculator</b><span>National after-tax estimator →</span></a>
            <a href="/take-home-pay-by-state"><b>Take-Home Pay by State</b><span>All 50 states ranked →</span></a>
            <a href="/net-pay-calculator"><b>Net Pay Definition</b><span>Formula, example, and vocabulary →</span></a>
            <a href="/hourly-paycheck-calculator"><b>Hourly Paycheck Calculator</b><span>Overtime and hourly net pay →</span></a>
            <a href="/biweekly-paycheck-calculator"><b>Biweekly Paycheck Calculator</b><span>26 checks a year →</span></a>
            <a href="/salary"><b>Salary After Tax</b><span>Net pay for every salary →</span></a>
            <a href="/401k-paycheck-impact-calculator"><b>401(k) Paycheck Impact</b><span>What a contribution costs →</span></a>
            <a href="/state-paycheck-calculators"><b>All State Calculators</b><span>52 location engines →</span></a>
          </div>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
