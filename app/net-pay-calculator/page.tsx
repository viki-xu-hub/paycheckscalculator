import type { Metadata } from "next";
import PaycheckCalculator from "../components/PaycheckCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { calculatePaycheck, PAY_PERIODS, type PayFrequency, type SupportedState } from "../lib/payroll";

const YEAR = "2026";
const PATH = "/net-pay-calculator";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `Net Pay Calculator ${YEAR}: Gross to Net Pay After Taxes`;
const DESCRIPTION = `Free ${YEAR} net pay calculator: turn gross salary into net pay per paycheck after federal tax, FICA, state tax and pre-tax deductions in all 50 states.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website" },
};

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const net = (gross: number, state: SupportedState, frequency: PayFrequency = "biweekly", retirementPercent = 0) =>
  calculatePaycheck({ grossAnnual: gross, frequency, status: "single", state, retirementPercent });

// Net pay by salary, single filer, no pre-tax deductions — same engine as the calculator above.
const SALARIES = [30000, 40000, 50000, 60000, 75000, 100000, 125000, 150000];
const TABLE_STATES: { code: SupportedState; name: string; href: string }[] = [
  { code: "TX", name: "Texas", href: "/texas-paycheck-calculator" },
  { code: "CA", name: "California", href: "/california-paycheck-calculator" },
  { code: "NY", name: "New York", href: "/new-york-paycheck-calculator" },
  { code: "IL", name: "Illinois", href: "/illinois-paycheck-calculator" },
];
const salaryRows = SALARIES.map(s => ({ salary: s, cells: TABLE_STATES.map(st => net(s, st.code)) }));

// Worked example: $65,000 in Illinois, biweekly, 5% to a 401(k).
const EX_GROSS = 65000;
const ex = net(EX_GROSS, "IL", "biweekly", 5);
const exPer = (n: number) => n / ex.periods;
const exTaxes = ex.federal + ex.socialSecurity + ex.medicare + ex.stateIncomeTax + ex.statePayrollPremiums;

const FREQS: PayFrequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const FREQ_LABEL: Record<PayFrequency, string> = { weekly: "Weekly", biweekly: "Biweekly", semimonthly: "Semimonthly", monthly: "Monthly" };
const FREQ_HREF: Record<PayFrequency, string> = {
  weekly: "/weekly-paycheck-calculator",
  biweekly: "/biweekly-paycheck-calculator",
  semimonthly: "/semimonthly-paycheck-calculator",
  monthly: "/monthly-paycheck-calculator",
};
const tx60 = net(60000, "TX");

const faqs = [
  {
    q: "What is net pay?",
    a: "Net pay is the amount you actually receive after everything is taken out of your gross pay: federal income tax, Social Security, Medicare, state and local income tax, and deductions such as 401(k) contributions and health insurance premiums. It is the figure on the \"net pay\" line of your pay stub and the amount deposited in your bank account.",
  },
  {
    q: "How do I calculate net pay from gross pay?",
    a: "Start with gross pay for the period. Subtract pre-tax deductions (traditional 401(k), health insurance, HSA), then federal income tax withholding, Social Security at 6.2%, Medicare at 1.45%, and state and local income tax. Finally subtract after-tax deductions such as Roth 401(k) contributions or union dues. What is left is net pay.",
  },
  {
    q: "What is the difference between gross pay and net pay?",
    a: `Gross pay is what you earn before anything is taken out: your salary divided by the number of paychecks, or your hourly rate times hours worked. Net pay is what is left after taxes and deductions. A single filer earning ${fmt.format(60000)} in Texas grosses ${fmt2.format(60000 / 26)} every two weeks and nets about ${fmt2.format(tx60.netAnnual / 26)}.`,
  },
  {
    q: "What percentage of gross pay is net pay?",
    a: `For most people, 70% to 85%. Without retirement contributions, a single filer on ${fmt.format(50000)} keeps about ${((salaryRows[2].cells[0].netAnnual / 50000) * 100).toFixed(0)}% in Texas and ${((salaryRows[2].cells[1].netAnnual / 50000) * 100).toFixed(0)}% in California. The share falls as income rises, because more of each dollar lands in higher federal and state brackets.`,
  },
  {
    q: "Is net pay the same as take-home pay?",
    a: "Yes. Net pay, take-home pay and after-tax pay all mean the amount you receive after taxes and deductions. Strictly, \"after-tax pay\" sometimes leaves out non-tax deductions like insurance premiums, but on a pay stub net pay and take-home pay are the same number.",
  },
  {
    q: "Why is my net pay different from this calculator?",
    a: "The calculator uses the 2026 IRS percentage method and each state's published withholding formula, with the deductions you enter. Differences usually come from items it can't see: health, dental and vision premiums, extra withholding or credits on your W-4, local taxes, wage garnishments, or a supplemental rate applied to a bonus in that paycheck.",
  },
  {
    q: "Does net pay include 401(k) contributions?",
    a: "No. Contributions are taken out of gross pay before you are paid, so they lower net pay. A traditional 401(k) contribution also lowers your federal and most state income tax, so net pay drops by less than the amount you save. It does not lower Social Security or Medicare.",
  },
  {
    q: "How much is net pay on a $60,000 salary?",
    a: `For a single filer with no pre-tax deductions, about ${fmt.format(salaryRows[3].cells[0].netAnnual)} a year in Texas, ${fmt.format(salaryRows[3].cells[1].netAnnual)} in California and ${fmt.format(salaryRows[3].cells[2].netAnnual)} in New York. Paid biweekly, that is ${fmt2.format(salaryRows[3].cells[0].netAnnual / 26)}, ${fmt2.format(salaryRows[3].cells[1].netAnnual / 26)} and ${fmt2.format(salaryRows[3].cells[2].netAnnual / 26)} per paycheck.`,
  },
];

export default function NetPayCalculatorPage() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Net Pay Calculator",
    url: CANONICAL,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: DESCRIPTION,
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
      { "@type": "ListItem", position: 2, name: "Net Pay Calculator", item: CANONICAL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} GROSS TO NET</div>
        <h1>Net Pay Calculator <em>{YEAR}</em></h1>
        <div className="hero-intro">
          <p>
            This net pay calculator turns your gross salary into net pay: what lands in your account after federal
            income tax, Social Security, Medicare, state tax and pre-tax deductions. Enter your salary, pay frequency
            and state, and every line of the gross-to-net calculation is shown per paycheck.
          </p>
        </div>
        <PaycheckCalculator defaultSalary={60000} defaultRetirement={0} defaultPreTax={0} />
        <div className="hero-more">
          <p>
            Federal withholding follows the {YEAR} IRS percentage method in Publication 15-T, and state tax uses each
            state&apos;s own {YEAR} withholding formula. Add your 401(k) percentage and other pre-tax deductions to
            match your pay stub. Paid by the hour? Use the{" "}
            <a className="text-link" href="/hourly-paycheck-calculator">hourly paycheck calculator</a>.
          </p>
        </div>
        <div className="trust-row">
          <span>IRS Pub. 15-T ({YEAR})</span>
          <span>All 50 states + DC</span>
          <span>Free to Use</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">THE FORMULA</p>
        <h2>How to Calculate Net Pay</h2>
        <section>
          <p>
            <strong>Net pay = gross pay − pre-tax deductions − taxes − after-tax deductions.</strong> Payroll works it
            out in this order, because pre-tax deductions change how much income tax is owed:
          </p>
          <ol>
            <li><strong>Gross pay</strong> for the period: annual salary ÷ number of paychecks, or hours × hourly rate plus overtime.</li>
            <li><strong>Pre-tax deductions</strong>: traditional 401(k) or 403(b), health, dental and vision premiums, HSA and FSA contributions.</li>
            <li><strong>Federal income tax</strong>, from your W-4 and the IRS withholding tables.</li>
            <li><strong>FICA</strong>: Social Security at 6.2% up to the {fmt.format(184500)} wage base, and Medicare at 1.45%, plus 0.9% on wages over {fmt.format(200000)}.</li>
            <li><strong>State and local income tax</strong>, where it applies. Nine states have no wage income tax.</li>
            <li><strong>After-tax deductions</strong>: Roth 401(k), union dues, garnishments, charitable payroll gifts.</li>
          </ol>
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
              alt={`Net pay calculator example: ${fmt2.format(exPer(ex.grossAnnual))} gross biweekly pay in Illinois becomes ${fmt2.format(exPer(ex.netAnnual))} net pay after federal tax, FICA, Illinois tax and a 5% 401(k)`}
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

      <article className="long-seo">
        <p className="kicker">NET PAY BY SALARY</p>
        <h2>{YEAR} Net Pay by Salary and State</h2>
        <section>
          <p>
            Annual net pay for a single filer with no pre-tax deductions, and the biweekly paycheck in brackets.
            Texas has no state income tax; the other three show how much state tax changes the answer.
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
          <p>
            Other states are on the <a className="text-link" href="/state-paycheck-calculators">state paycheck calculators</a>{" "}
            page, and every salary links to its own after-tax breakdown.
          </p>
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
                      <td><a className="text-link" href={FREQ_HREF[f]}>{FREQ_LABEL[f]}</a></td>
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
        <p className="kicker">RAISE YOUR NET PAY</p>
        <h2>What Changes Your Net Pay</h2>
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
        <h2>Net Pay Calculator FAQ</h2>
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
            <a href="/"><b>Paycheck Calculator</b><span>Take-home pay after tax →</span></a>
            <a href="/hourly-wage-calculator"><b>Hourly Wage Calculator</b><span>Hourly to salary and back →</span></a>
            <a href="/hourly-paycheck-calculator"><b>Hourly Paycheck Calculator</b><span>Net pay with overtime →</span></a>
            <a href="/salary"><b>Salary After Tax</b><span>Net pay for every salary →</span></a>
            <a href="/gross-up-calculator"><b>Gross-Up Calculator</b><span>Net to gross →</span></a>
            <a href="/pay-stub-calculator"><b>Pay Stub Calculator</b><span>Check your stub line by line →</span></a>
            <a href="/ytd-calculator"><b>YTD Calculator</b><span>Year-to-date pay to annual income →</span></a>
          </div>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
