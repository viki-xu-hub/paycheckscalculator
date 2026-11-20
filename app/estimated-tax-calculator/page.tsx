import type { Metadata } from "next";
import EstimatedTaxCalculator from "../components/EstimatedTaxCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import WorksheetCluster from "../components/WorksheetCluster";
import { DUE_DATES, EST_YEAR, estimatedTax, type EstimatedTaxInput } from "../lib/estimatedTax";
import { capitalGains, money, money2, statusByKey } from "../lib/qualifiedDividends";

const YEAR = String(EST_YEAR);
const PRIOR = String(EST_YEAR - 1);
const NEXT = String(EST_YEAR + 1);
const PATH = "/estimated-tax-calculator";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `Estimated Tax Calculator ${YEAR}: Quarterly 1099 Payments`;
const DESCRIPTION = `Free ${YEAR} estimated tax calculator: enter 1099 profit, wages and last year's tax to get your quarterly payment, the safe harbor and due dates.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website" },
};

const single = statusByKey.single;
const married = statusByKey.married;

const base: EstimatedTaxInput = {
  status: "single",
  selfEmployment: 0,
  wages: 0,
  otherIncome: 0,
  withholding: 0,
  credits: 0,
  priorYearTax: null,
  priorYearHighIncome: false,
  qbi: true,
  paidSoFar: 0,
};

// Quick-reference table: a single filer with only self-employment income, paying 90% of this year's tax.
const PROFITS = [30000, 50000, 75000, 100000, 150000, 200000];
const byProfit = PROFITS.map(p => ({ profit: p, r: estimatedTax({ ...base, selfEmployment: p }) }));

// Worked examples, computed by the same engine as the calculator.
const exFreelancer = estimatedTax({ ...base, selfEmployment: 80000, priorYearTax: 12000 });
const exSideGig = estimatedTax({ ...base, status: "married", wages: 95000, withholding: 7600, selfEmployment: 25000, priorYearTax: 9000 });
const exNoPay = estimatedTax({ ...base, wages: 70000, withholding: 6800, otherIncome: 3000, qbi: false, priorYearTax: 6500 });

const faqs = [
  {
    q: `How do I calculate my ${YEAR} estimated tax?`,
    a: `Project your ${YEAR} income, subtract the standard deduction (${money(single.standardDeduction)} single, ${money(married.standardDeduction)} married filing jointly) and figure the income tax on what is left. Add self-employment tax of 15.3% on 92.35% of your net profit. Your required payment is the smaller of 90% of that total or 100% of last year's tax (110% if last year's AGI was over $150,000). Subtract withholding and divide by four.`,
  },
  {
    q: "Who has to pay estimated taxes?",
    a: `Anyone who expects to owe $1,000 or more when they file, after withholding and refundable credits. That usually means freelancers, 1099 contractors, small-business owners, landlords, retirees with untaxed distributions and anyone with large investment income. You don't need to pay if you owed no tax for a full 12-month ${PRIOR}.`,
  },
  {
    q: `When are ${YEAR} estimated tax payments due?`,
    a: `${DUE_DATES.map(d => d.date).join(", ").replace(/, ([^,]*)$/, " and $1")}. The January payment can be skipped if you file your ${YEAR} return by February 1, ${NEXT} and pay the whole balance with it.`,
  },
  {
    q: "What is the safe harbor for estimated taxes?",
    a: `You avoid the underpayment penalty if your withholding and estimated payments add up to at least the smaller of 90% of this year's tax or 100% of last year's. If last year's AGI was over $150,000 ($75,000 married filing separately), the prior-year figure is 110%. Paying the safe harbor only avoids the penalty; any balance is still due when you file.`,
  },
  {
    q: "How much should I set aside from 1099 income for taxes?",
    a: `For most freelancers, 20% to 30% of net profit covers federal income tax and self-employment tax. In the quick-reference table, a single filer with ${money(byProfit[2].profit)} of profit owes ${money(byProfit[2].r.totalTax)}, about ${byProfit[2].r.effectiveRate.toFixed(0)}% of profit. Add your state's income tax on top.`,
  },
  {
    q: "What happens if I don't pay estimated taxes?",
    a: "The IRS charges an underpayment penalty, figured on Form 2210 like interest: the short-term federal rate plus 3 percentage points, on each late quarter's shortfall, for the days it was late. It is not a flat fine, so paying a missed quarter as soon as possible stops it growing.",
  },
  {
    q: "Can I pay all of my estimated tax at once?",
    a: "Yes, by the first due date. Paying it all in January of the following year is too late for the earlier quarters, because each quarter's payment is due by its own date. If your income comes unevenly, the annualized income method on Form 2210 Schedule AI can lower the earlier payments.",
  },
  {
    q: "I have a job and a side business. Do I still need to pay quarterly?",
    a: "Not if you raise your W-4 withholding enough to cover the extra tax. Withholding counts as paid evenly through the year, even if you increase it in November, which makes it the easiest way to catch up on a shortfall late in the year.",
  },
  {
    q: "How do I make an estimated tax payment?",
    a: "Online through IRS Direct Pay, your IRS online account or EFTPS, by debit or credit card through an approved processor, or by mailing a check with a Form 1040-ES voucher. Choose the payment type \"estimated tax\" and the correct tax year.",
  },
];

export default function EstimatedTaxCalculatorPage() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${YEAR} Estimated Tax Calculator`,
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
      { "@type": "ListItem", position: 2, name: "Estimated Tax Calculator", item: CANONICAL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} QUARTERLY ESTIMATED TAX</div>
        <h1>Estimated Tax Calculator <em>{YEAR}</em></h1>
        <div className="hero-intro">
          <p>
            Self-employed, freelancing on the side or earning income nobody withholds tax from? This estimated tax
            calculator works out your {YEAR} federal tax, applies the IRS safe harbor and tells you how much to pay each
            quarter, or whether you need to pay at all.
          </p>
        </div>
        <EstimatedTaxCalculator />
        <div className="hero-more">
          <p>
            It follows the Form 1040-ES Estimated Tax Worksheet: income tax at the {YEAR} rates, self-employment tax,
            then the smaller of 90% of this year&apos;s tax or 100%/110% of last year&apos;s. Rates and standard
            deductions are from {capitalGains.source.label}. The next payment is due {DUE_DATES[3].date}.
          </p>
        </div>
        <div className="trust-row">
          <span>{capitalGains.source.label}</span>
          <span>Form 1040-ES method</span>
          <span>Free to Use</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">HOW IT WORKS</p>
        <h2>How the Estimated Tax Calculator Figures Your Payment</h2>
        <section>
          <ol>
            <li><strong>Self-employment tax.</strong> 15.3% on 92.35% of net profit: 12.4% Social Security up to the {money(184500)} wage base (W-2 wages count first) and 2.9% Medicare with no cap.</li>
            <li><strong>Adjusted gross income.</strong> Profit, wages and other income, minus half of the self-employment tax.</li>
            <li><strong>Taxable income.</strong> AGI minus the {YEAR} standard deduction and, if you choose, the 20% qualified business income deduction.</li>
            <li><strong>Income tax.</strong> The {YEAR} rate schedule for your filing status, minus credits such as the child tax credit.</li>
            <li><strong>Required annual payment.</strong> The smaller of 90% of the total tax or 100% of your {PRIOR} tax (110% if {PRIOR} AGI was over $150,000).</li>
            <li><strong>Quarterly payment.</strong> The required payment minus withholding, divided by four. If the result is zero, or you would owe less than $1,000 at filing, no payments are needed.</li>
          </ol>
          <p>
            To work it by hand, line by line, use the{" "}
            <a className="text-link" href="/estimated-tax-worksheet">{YEAR} Estimated Tax Worksheet</a>. The rules behind it
            are in <a className="text-link" href="/publication-505">IRS Publication 505</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">QUICK REFERENCE</p>
        <h2>{YEAR} Estimated Tax by Self-Employment Income</h2>
        <section>
          <p>
            A single filer whose only income is self-employment profit, with the standard deduction and the QBI
            deduction, paying 90% of the {YEAR} tax. Paying 100% of last year&apos;s tax instead may be lower.
          </p>
          <figure className="bracket-figure">
            <img
              src="/images/pay-tools/estimated-tax-by-profit.svg"
              alt={`Estimated tax calculator chart: ${YEAR} federal tax on ${money(byProfit[2].profit)} of self-employment profit is ${money(byProfit[2].r.totalTax)}, or ${money(byProfit[2].r.quarterlyPayment)} a quarter, split into self-employment tax and income tax`}
              width={880}
              height={402}
              loading="lazy"
              decoding="async"
            />
            <figcaption>{YEAR} self-employment tax and income tax by net profit, with the quarterly payment.</figcaption>
          </figure>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Net profit</th><th>SE tax</th><th>Income tax</th><th>Total {YEAR} tax</th><th>Quarterly payment</th></tr>
              </thead>
              <tbody>
                {byProfit.map(({ profit, r }) => (
                  <tr key={profit}>
                    <td>{money(profit)}</td>
                    <td>{money(r.seTax)}</td>
                    <td>{money(r.incomeTax)}</td>
                    <td>{money(r.totalTax)} ({r.effectiveRate.toFixed(1)}%)</td>
                    <td>{money(r.quarterlyPayment)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            For the self-employment tax piece on its own, use the{" "}
            <a className="text-link" href="/self-employment-tax-calculator">self-employment tax calculator</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">DEADLINES</p>
        <h2>{YEAR} Estimated Tax Due Dates</h2>
        <section>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Payment</th><th>Due date</th><th>Income earned</th></tr></thead>
              <tbody>
                {DUE_DATES.map(d => (
                  <tr key={d.quarter}><td>{d.quarter}</td><td>{d.date}</td><td>{d.covers}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The quarters are not equal: the second covers two months and the fourth covers four. If a due date falls on
            a weekend or federal holiday, it moves to the next business day. Missed the September payment? Pay it now:
            the penalty is charged daily, so a late payment costs less than none.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WORKED EXAMPLES</p>
        <h2>Estimated Tax Examples</h2>
        <section>
          <p>
            <strong>Full-time freelancer, single, {money(80000)} profit, {money(12000)} of tax last year.</strong> The{" "}
            {YEAR} bill is {money2(exFreelancer.totalTax)}: {money2(exFreelancer.seTax)} of self-employment tax and{" "}
            {money2(exFreelancer.incomeTax)} of income tax. 90% of that is {money2(exFreelancer.currentYearTarget)}, but
            last year&apos;s {money(12000)} is smaller, so the required payment is {money2(exFreelancer.requiredAnnualPayment)}:{" "}
            <strong>{money2(exFreelancer.quarterlyPayment)} a quarter</strong>. The remaining{" "}
            {money2(exFreelancer.totalTax - exFreelancer.requiredAnnualPayment)} is due in April {NEXT}, penalty-free.
          </p>
          <p>
            <strong>Married couple with a side business.</strong> {money(95000)} of wages with {money(7600)} withheld,
            plus {money(25000)} of 1099 profit, and {money(9000)} of tax last year. Total {YEAR} tax is{" "}
            {money2(exSideGig.totalTax)}. The safe harbor is {money2(exSideGig.requiredAnnualPayment)}; after withholding
            that leaves {money2(Math.max(0, exSideGig.dueAfterWithholding))}, or{" "}
            <strong>{money2(exSideGig.quarterlyPayment)} a quarter</strong>. Raising W-4 withholding by the same amount
            would do the job without quarterly payments.
          </p>
          <p>
            <strong>Employee with a little interest income.</strong> {money(70000)} of wages, {money(6800)} withheld and{" "}
            {money(3000)} of interest. The tax is {money2(exNoPay.totalTax)}, so withholding leaves{" "}
            {money2(Math.max(0, exNoPay.balanceAfterWithholding))} to pay at filing: under $1,000, so{" "}
            <strong>no estimated payments are needed</strong>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">LOWER OR AVOID THE PAYMENTS</p>
        <h2>Ways to Pay Less Each Quarter</h2>
        <section>
          <ul className="checklist">
            <li><strong>Use last year&apos;s tax.</strong> If income is rising, 100% (or 110%) of last year&apos;s tax is a fixed, smaller target than 90% of this year&apos;s.</li>
            <li><strong>Withhold more from a W-2 job.</strong> Extra withholding on a new W-4 counts as paid evenly through the year.</li>
            <li><strong>Fund a SEP-IRA or solo 401(k).</strong> Contributions cut AGI and the income tax, though not the self-employment tax.</li>
            <li><strong>Deduct health insurance premiums.</strong> Self-employed health insurance is an above-the-line deduction.</li>
            <li><strong>Annualize uneven income.</strong> If most of your income arrives late in the year, Form 2210 Schedule AI lets the earlier payments be smaller.</li>
            <li><strong>Apply last year&apos;s refund.</strong> An overpayment applied to {YEAR} counts toward the first quarter.</li>
          </ul>
        </section>
      </article>

      <div className="faq" id="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Estimated Tax FAQ</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">SOURCES</p>
        <h3>Where these figures come from</h3>
        <section>
          <p>
            {YEAR} rate schedules and standard deductions are from{" "}
            <a className="text-link" href={capitalGains.source.url} target="_blank" rel="noopener noreferrer">
              {capitalGains.source.label}
            </a>
            . The safe harbor, $1,000 test and due dates follow the {YEAR} Form 1040-ES instructions and{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p505" target="_blank" rel="noopener noreferrer">
              IRS Publication 505
            </a>
            . The {money(184500)} Social Security wage base is the SSA&apos;s {YEAR} figure.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> an estimate, not tax advice. It assumes the standard deduction, taxes all income
            at ordinary rates, simplifies the QBI deduction and leaves out the alternative minimum tax, the net
            investment income tax, refundable credits and state tax.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Rates current for tax year {YEAR}</small></p>
        </div>
      </article>

      <WorksheetCluster current={PATH} />

      <SiteFooter />
    </main>
  );
}
