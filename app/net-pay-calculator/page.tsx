import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { calculatePaycheck, PAY_PERIODS, type PayFrequency, type SupportedState } from "../lib/payroll";

const YEAR = "2026";
const PATH = "/net-pay-calculator";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `Net Pay: Definition, Formula, and Gross-to-Net Example (${YEAR})`;
const DESCRIPTION = `Net pay is gross pay minus taxes and deductions. Learn the net pay formula, see a worked gross-to-net example, and compare net pay with gross pay.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "article" },
};

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const net = (gross: number, state: SupportedState, frequency: PayFrequency = "biweekly", retirementPercent = 0) =>
  calculatePaycheck({ grossAnnual: gross, frequency, status: "single", state, retirementPercent });

// Reference table only — the interactive calculator lives on /take-home-pay-calculator.
const SALARIES = [30000, 40000, 50000, 60000, 75000, 100000, 125000, 150000];
const TABLE_STATES: { code: SupportedState; name: string; href: string }[] = [
  { code: "TX", name: "Texas", href: "/texas-paycheck-calculator" },
  { code: "CA", name: "California", href: "/california-paycheck-calculator" },
  { code: "NY", name: "New York", href: "/new-york-paycheck-calculator" },
  { code: "IL", name: "Illinois", href: "/illinois-paycheck-calculator" },
];
const salaryRows = SALARIES.map(s => ({ salary: s, cells: TABLE_STATES.map(st => net(s, st.code)) }));

// Net pay by state at one salary: the table the "net pay calculator by state"
// searcher needs, with the 50-state comparison one click away.
const NET_STATE_ROWS = [
  { code: "TX" as const, name: "Texas", href: "/texas-paycheck-calculator" },
  { code: "FL" as const, name: "Florida", href: "/florida-paycheck-calculator" },
  { code: "WA" as const, name: "Washington", href: "/washington-paycheck-calculator" },
  { code: "CA" as const, name: "California", href: "/california-paycheck-calculator" },
  { code: "NY" as const, name: "New York", href: "/new-york-paycheck-calculator" },
  { code: "IL" as const, name: "Illinois", href: "/illinois-paycheck-calculator" },
  { code: "NJ" as const, name: "New Jersey", href: "/new-jersey-paycheck-calculator" },
  { code: "GA" as const, name: "Georgia", href: "/georgia-paycheck-calculator" },
].map(state => {
  const result = net(75000, state.code);
  return {
    ...state,
    stateTax: result.stateIncomeTax,
    netAnnual: result.netAnnual,
    effective: ((result.grossAnnual - result.netAnnual) / result.grossAnnual) * 100,
  };
});

// Worked example: $65,000 in Illinois, biweekly, 5% to a 401(k).
const EX_GROSS = 65000;
const ex = net(EX_GROSS, "IL", "biweekly", 5);
const exPer = (n: number) => n / ex.periods;
const exTaxes = ex.federal + ex.socialSecurity + ex.medicare + ex.stateIncomeTax + ex.statePayrollPremiums;

const FREQS: PayFrequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const FREQ_LABEL: Record<PayFrequency, string> = { weekly: "Weekly", biweekly: "Biweekly", semimonthly: "Semimonthly", monthly: "Monthly" };

const faqs = [
  {
    q: "What is net pay?",
    a: "Net pay is the amount you actually receive after everything is taken out of your gross pay: federal income tax, Social Security, Medicare, state and local income tax, and deductions such as 401(k) contributions and health insurance premiums. It is the figure on the \"net pay\" line of your pay stub and the amount deposited in your bank account.",
  },
  {
    q: "How do you calculate net pay from gross pay?",
    a: "Start with gross pay for the period. Subtract pre-tax deductions (traditional 401(k), health insurance, HSA), then federal income tax withholding, Social Security at 6.2%, Medicare at 1.45%, and state and local income tax. Finally subtract after-tax deductions such as Roth 401(k) contributions or union dues. What is left is net pay.",
  },
  {
    q: "Is net pay the same as take-home pay?",
    a: "In everyday use, yes. Net pay, take-home pay, and after-tax pay all describe the amount that reaches your bank account. Strictly, \"after-tax pay\" sometimes leaves out non-tax deductions such as insurance premiums, while net pay includes every deduction on the stub. For a paycheck, net pay and take-home pay are the same number.",
  },
  {
    q: "What is the difference between gross pay and net pay?",
    a: `Gross pay is what you earn before anything is taken out: your salary divided by the number of paychecks, or your hourly rate times hours worked. Net pay is what is left after taxes and deductions. A single filer earning ${fmt.format(60000)} in Texas grosses ${fmt2.format(60000 / 26)} every two weeks and nets about ${fmt2.format(net(60000, "TX").netAnnual / 26)}.`,
  },
  {
    q: "What percentage of gross pay is net pay?",
    a: `For most people, 70% to 85%. Without retirement contributions, a single filer on ${fmt.format(50000)} keeps about ${((salaryRows[2].cells[0].netAnnual / 50000) * 100).toFixed(0)}% in Texas and ${((salaryRows[2].cells[1].netAnnual / 50000) * 100).toFixed(0)}% in California. The share falls as income rises, because more of each dollar lands in higher federal and state brackets.`,
  },
  {
    q: "Does net pay include 401(k) contributions?",
    a: "No. Contributions are taken out of gross pay before you are paid, so they lower net pay. A traditional 401(k) contribution also lowers your federal and most state income tax, so net pay drops by less than the amount you save. It does not lower Social Security or Medicare.",
  },
  {
    q: "Is net pay the same as taxable income?",
    a: "No. Net pay is a cash-flow figure: what is left after withholding and deductions. Taxable income is the amount the IRS and your state actually tax after adjustments, the standard or itemized deduction, and other subtractions. A 401(k) contribution lowers taxable income and net pay at the same time, but health-insurance premiums may lower net pay without changing federal taxable income.",
  },
  {
    q: "Why is my net pay different from a calculator?",
    a: "The usual causes are items the calculator cannot see: health, dental, and vision premiums, extra withholding or credits on your W-4, local taxes, wage garnishments, or a supplemental rate applied to a bonus in that paycheck. Year-to-date Social Security wage caps can also make a late-year check larger.",
  },
  {
    q: "How much is net pay on a $60,000 salary?",
    a: `For a single filer with no pre-tax deductions, about ${fmt.format(salaryRows[3].cells[0].netAnnual)} a year in Texas, ${fmt.format(salaryRows[3].cells[1].netAnnual)} in California, and ${fmt.format(salaryRows[3].cells[2].netAnnual)} in New York. Paid biweekly, that is ${fmt2.format(salaryRows[3].cells[0].netAnnual / 26)}, ${fmt2.format(salaryRows[3].cells[1].netAnnual / 26)}, and ${fmt2.format(salaryRows[3].cells[2].netAnnual / 26)} per paycheck.`,
  },
  {
    q: "Where can I calculate my own net pay?",
    a: "Use the take-home pay calculator. It starts from annual salary or hourly rate, lets you pick a state, filing status, and 401(k) percentage, and shows net pay per year, month, biweekly check, and week. This page explains the definition and the formula; the calculator does the arithmetic.",
  },
];

export default function NetPayDefinitionPage() {
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: CANONICAL,
    description: DESCRIPTION,
    about: { "@type": "DefinedTerm", name: "Net pay", description: "The amount of pay remaining after taxes and deductions are withheld from gross pay." },
    isPartOf: { "@type": "WebSite", name: "Paycheck Atlas", url: "https://www.paycheckscalculator.org" },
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
      { "@type": "ListItem", position: 2, name: "Net Pay Definition", item: CANONICAL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} PAYROLL DEFINITION</div>
        <h1>What Is Net Pay?</h1>
        <div className="hero-intro">
          <p>
            <strong>Net pay is gross pay minus every tax and deduction withheld from a paycheck.</strong> It is the
            amount on the &quot;net pay&quot; line of a pay stub and the amount that reaches your bank account. This
            page explains the definition, the formula, and a worked gross-to-net example. To run your own numbers,
            use the <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a>.
          </p>
        </div>
        <div className="calc-note" style={{ maxWidth: 760, margin: "22px auto 0" }}>
          <p><strong>Net pay formula:</strong> gross pay − pre-tax deductions − income taxes − FICA − after-tax deductions = net pay.</p>
          <p>
            Net pay is also called take-home pay. Gross pay is the amount before deductions; taxable income is the
            amount a tax return actually taxes. The three numbers answer different questions.
          </p>
        </div>
        <div className="tool-links" style={{ maxWidth: 760, margin: "24px auto 0" }}>
          <a href="/take-home-pay-calculator">
            <b>Take-Home Pay Calculator</b>
            <span>Salary or hourly, state, filing status, 401(k) →</span>
          </a>
          <a href="/take-home-pay-by-state">
            <b>Take-Home Pay by State</b>
            <span>Compare all 50 states on the same salary →</span>
          </a>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">THE DEFINITION</p>
        <h2>Net Pay, Gross Pay, and Take-Home Pay</h2>
        <section>
          <p>
            <strong>Gross pay</strong> is the money you earn before anything is withheld. For a salaried employee it is
            annual salary divided by the number of pay periods; for an hourly employee it is hours worked times the
            hourly rate, plus overtime and other premium pay.
          </p>
          <p>
            <strong>Net pay</strong> is what remains after the employer removes mandatory taxes and the deductions you
            elected. The payroll system calculates it in a specific order, because pre-tax deductions change how much
            income tax is owed:
          </p>
          <ol>
            <li><strong>Gross pay</strong> for the period.</li>
            <li><strong>Pre-tax deductions</strong>: traditional 401(k) or 403(b), health, dental, and vision premiums, HSA and FSA contributions.</li>
            <li><strong>Federal income tax</strong>, from your W-4 and the IRS withholding tables.</li>
            <li><strong>FICA</strong>: Social Security at 6.2% up to the {fmt.format(184500)} wage base, and Medicare at 1.45%, plus 0.9% on wages over {fmt.format(200000)}.</li>
            <li><strong>State and local income tax</strong>, where it applies. Nine states have no wage income tax.</li>
            <li><strong>After-tax deductions</strong>: Roth 401(k), union dues, garnishments, charitable payroll gifts.</li>
          </ol>
          <p>
            <strong>Take-home pay</strong> is the everyday name for net pay. Some payroll guides use &quot;after-tax
            pay&quot; for gross pay minus taxes only, leaving out insurance and retirement contributions. On a pay stub,
            net pay is the final line and includes every deduction, so it is the number to use for budgeting.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WORKED EXAMPLE</p>
        <h2>Gross to Net Pay: a {fmt.format(EX_GROSS)} Salary in Illinois</h2>
        <section>
          <p>
            A single filer paid biweekly ({ex.periods} paychecks a year), contributing 5% to a 401(k). One paycheck:
          </p>
          <figure className="bracket-figure">
            <img
              src="/images/pay-tools/net-pay-gross-to-net.svg"
              alt={`Net pay definition example: ${fmt2.format(exPer(ex.grossAnnual))} gross biweekly pay in Illinois becomes ${fmt2.format(exPer(ex.netAnnual))} net pay after federal tax, FICA, Illinois tax and a 5% 401(k)`}
              width={880}
              height={350}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Where each dollar of a {fmt.format(EX_GROSS)} Illinois paycheck goes, gross to net.</figcaption>
          </figure>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Line</th><th>Per paycheck</th><th>Per year</th></tr></thead>
              <tbody>
                <tr><td>Gross pay</td><td>{fmt2.format(exPer(ex.grossAnnual))}</td><td>{fmt.format(ex.grossAnnual)}</td></tr>
                <tr><td>401(k), 5%</td><td>−{fmt2.format(exPer(ex.preTaxAnnual))}</td><td>−{fmt.format(ex.preTaxAnnual)}</td></tr>
                <tr><td>Federal income tax</td><td>−{fmt2.format(exPer(ex.federal))}</td><td>−{fmt.format(ex.federal)}</td></tr>
                <tr><td>Social Security (6.2%)</td><td>−{fmt2.format(exPer(ex.socialSecurity))}</td><td>−{fmt.format(ex.socialSecurity)}</td></tr>
                <tr><td>Medicare (1.45%)</td><td>−{fmt2.format(exPer(ex.medicare))}</td><td>−{fmt.format(ex.medicare)}</td></tr>
                <tr><td>Illinois income tax (4.95%)</td><td>−{fmt2.format(exPer(ex.stateIncomeTax))}</td><td>−{fmt.format(ex.stateIncomeTax)}</td></tr>
                <tr><td><strong>Net pay</strong></td><td><strong>{fmt2.format(exPer(ex.netAnnual))}</strong></td><td><strong>{fmt.format(ex.netAnnual)}</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p>
            Taxes take {fmt.format(exTaxes)}, or {((exTaxes / ex.grossAnnual) * 100).toFixed(1)}% of gross pay, and net
            pay is {((ex.netAnnual / ex.grossAnnual) * 100).toFixed(1)}% of gross. The 401(k) contribution is not lost
            money, but it is not in the paycheck either, which is why net pay is lower than &quot;after-tax&quot; pay.
          </p>
        </section>
      </article>

      <article className="long-seo" id="by-state">
        <p className="kicker">NET PAY BY STATE</p>
        <h2>Net Pay by State: Why the Same Salary Pays Differently</h2>
        <section>
          <p>
            Net pay is gross pay minus every withholding and deduction, and the state line is the biggest reason the
            same salary nets differently across states. A single filer on $75,000 with no 401(k) or local tax keeps
            the most in a state with no wage income tax, while the same salary in California or New York loses
            thousands to state income tax.
            State payroll premiums such as California SDI, New Jersey TDI/FLI, and Washington Paid Leave and WA Cares
            are not income tax, but they also reduce net pay.
          </p>
          <div className="table-wrap">
            <table aria-label="Net pay on $75,000 by state">
              <thead>
                <tr>
                  <th>State</th>
                  <th>State income tax on $75,000</th>
                  <th>Net pay on $75,000</th>
                  <th>Effective total tax rate</th>
                </tr>
              </thead>
              <tbody>
                {NET_STATE_ROWS.map(row => (
                  <tr key={row.code}>
                    <td><a className="text-link" href={row.href}>{row.name}</a></td>
                    <td>{fmt.format(row.stateTax)}</td>
                    <td>{fmt.format(row.netAnnual)}</td>
                    <td>{row.effective.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            These rows use the same assumptions as the salary table below: single filer, no pre-tax deductions, no
            local income tax. For the full ranking, open the{" "}
            <a className="text-link" href="/take-home-pay-by-state">take-home pay by state comparison</a>, which
            covers all 50 states on one salary and links every state calculator.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">NET PAY BY SALARY</p>
        <h2>{YEAR} Net Pay by Salary and State</h2>
        <section>
          <p>
            Annual net pay for a single filer with no pre-tax deductions, and the biweekly paycheck in brackets.
            Texas has no state income tax; the other three show how much state tax changes the answer. These are
            reference figures, not a calculator — use the{" "}
            <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a> for your own state,
            filing status, and 401(k).
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Gross salary</th>
                  {TABLE_STATES.map(st => <th key={st.code}><a className="text-link" href={st.href}>{st.name}</a></th>)}
                </tr>
              </thead>
              <tbody>
                {salaryRows.map(row => (
                  <tr key={row.salary}>
                    <td><a className="text-link" href={`/salary/${row.salary}-after-tax-calculator`}>{fmt.format(row.salary)}</a></td>
                    {row.cells.map((c, i) => (
                      <td key={TABLE_STATES[i].code}>{fmt.format(c.netAnnual)} ({fmt.format(c.netAnnual / 26)})</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">PER PAYCHECK</p>
        <h2>Net Pay per Paycheck by Pay Frequency</h2>
        <section>
          <p>
            The same {fmt.format(60000)} salary in Texas, split across different pay schedules. Annual net pay barely
            changes; the size of each check does.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Pay frequency</th><th>Paychecks a year</th><th>Gross per check</th><th>Net per check</th></tr></thead>
              <tbody>
                {FREQS.map(f => {
                  const r = net(60000, "TX", f);
                  return (
                    <tr key={f}>
                      <td>{FREQ_LABEL[f]}</td>
                      <td>{PAY_PERIODS[f]}</td>
                      <td>{fmt2.format(60000 / PAY_PERIODS[f])}</td>
                      <td>{fmt2.format(r.netAnnual / PAY_PERIODS[f])}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHAT CHANGES NET PAY</p>
        <h2>Why Your Net Pay Changes</h2>
        <section>
          <ul className="checklist">
            <li><strong>Your W-4.</strong> Claiming dependents in Step 3 lowers withholding; extra withholding in Step 4(c) raises it. A big refund means net pay was lower than it needed to be.</li>
            <li><strong>Pre-tax benefits.</strong> Moving money into an HSA or traditional 401(k) costs less than the contribution, because it is taken out before income tax.</li>
            <li><strong>Where you live.</strong> State tax ranges from nothing to more than 10% at high incomes, and some cities add their own.</li>
            <li><strong>The Social Security wage base.</strong> Earn over {fmt.format(184500)} and the 6.2% stops for the rest of the year, so late-year paychecks get bigger.</li>
            <li><strong>Bonuses.</strong> Supplemental pay is often withheld at a flat 22% federal rate, so a bonus check nets less than a regular one of the same size. See the <a className="text-link" href="/gross-up-calculator">gross-up calculator</a>.</li>
          </ul>
        </section>
      </article>

      <div className="faq" id="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Net Pay Definition FAQ</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">METHOD</p>
        <h3>How the net pay figures are calculated</h3>
        <section>
          <p>
            Federal withholding uses the {YEAR} annual percentage method from{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p15t" target="_blank" rel="noopener noreferrer">IRS Publication 15-T</a>{" "}
            with a {YEAR} Form W-4, Step 2 unchecked and no credits. Social Security and Medicare rates follow{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p15" target="_blank" rel="noopener noreferrer">IRS Publication 15 (Circular E)</a>, and the{" "}
            {fmt.format(184500)} wage base is the{" "}
            <a className="text-link" href="https://www.ssa.gov/oact/cola/cbb.html" target="_blank" rel="noopener noreferrer">SSA&apos;s contribution and benefit base</a>.
            Illinois uses the flat 4.95% rate in{" "}
            <a className="text-link" href="https://tax.illinois.gov/forms/withholding.html" target="_blank" rel="noopener noreferrer">Illinois Booklet IL-700-T</a>; every other
            state&apos;s {YEAR} method and source is listed on the <a className="text-link" href="/methodology">methodology</a> page.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> withholding is an estimate of the tax you will owe, not the final amount. Your
            actual net pay depends on your employer&apos;s payroll setup and the deductions on your pay stub.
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
            <a href="/take-home-pay-calculator"><b>Take-Home Pay Calculator</b><span>Salary or hourly, by state →</span></a>
            <a href="/take-home-pay-by-state"><b>Take-Home Pay by State</b><span>All 50 states compared →</span></a>
            <a href="/"><b>Paycheck Calculator</b><span>National after-tax estimator →</span></a>
            <a href="/hourly-wage-calculator"><b>Hourly Wage Calculator</b><span>Hourly to salary and back →</span></a>
            <a href="/salary"><b>Salary After Tax</b><span>Net pay for every salary →</span></a>
            <a href="/gross-up-calculator"><b>Gross-Up Calculator</b><span>Net to gross →</span></a>
            <a href="/pay-stub-calculator"><b>Pay Stub Calculator</b><span>Check your stub line by line →</span></a>
            <a href="/methodology"><b>Methodology</b><span>Sources and assumptions →</span></a>
          </div>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
