import type { Metadata } from "next";
import TaxBrackets2027Calculator from "../components/TaxBrackets2027Calculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { money, money2, statusByKey } from "../lib/qualifiedDividends";
import {
  BRACKETS_2027,
  IR_2027,
  REV_PROC_2027,
  STANDARD_DEDUCTION_2026,
  STANDARD_DEDUCTION_2027,
  ordinaryTax2027,
} from "../lib/taxYear2027";

const PATH = "/2027-tax-brackets";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const YEAR = 2027;

const ORDER = [
  { key: "single", label: "Single" },
  { key: "married", label: "Married filing jointly" },
  { key: "head", label: "Head of household" },
  { key: "separate", label: "Married filing separately" },
] as const;

const TITLE = `2027 Tax Brackets: 10% to 37% Rates and Tables`;
const DESCRIPTION = `2027 federal income tax brackets: 10%, 12%, 22%, 24%, 32%, 35% and 37% for single, married filing jointly, head of household and married filing separately, with the 2027 standard deduction and a calculator.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "article" },
};

const RATES = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];

/** "over $X" phrasing for the bottom of each bracket. */
const rangeText = (lower: number, upper: number | null) => {
  if (lower === 0) return upper === null ? "Any amount" : `Up to ${money(upper)}`;
  if (upper === null) return `Over ${money(lower)}`;
  return `${money(lower + 1)} – ${money(upper)}`;
};

const topBound = (key: "single" | "married" | "head" | "separate", i: number): number | null =>
  i + 1 < BRACKETS_2027[key].length ? BRACKETS_2027[key][i + 1][0] : null;

const INCOMES = [50000, 75000, 100000, 150000];

const examples = INCOMES.map(income => ({
  income,
  rows: ORDER.map(({ key }) => {
    const taxable = Math.max(0, income - STANDARD_DEDUCTION_2027[key]);
    const tax = ordinaryTax2027(taxable, key);
    return { key, tax, rate: tax / income };
  }),
}));

const faqs = [
  {
    q: "What are the 2027 tax brackets?",
    a: `The 2027 federal income tax has seven rates: 10%, 12%, 22%, 24%, 32%, 35% and 37%. For a single filer the 22% rate applies above ${money(52025)} of taxable income, the 24% rate above ${money(109125)} and the top 37% rate above ${money(661375)}. For married couples filing jointly those thresholds are ${money(104050)}, ${money(218250)} and ${money(793650)}.`,
  },
  {
    q: "When will the 2027 tax brackets be released?",
    a: `They already have been. The IRS published the 2027 brackets and standard deduction on November 5, 2026 in ${REV_PROC_2027.label}, and the 2027 retirement-plan limits on November 12, 2026. The 2028 figures are expected in the fall of 2027, at the same point in the calendar.`,
  },
  {
    q: "Did the 2027 tax brackets go up?",
    a: `Yes, the thresholds moved up with inflation, about 3.2% on average. The 10% bracket for single filers now runs to ${money(12800)} instead of ${money(statusByKey.single.brackets[1][0])}, and the 37% rate starts at ${money(661375)} instead of ${money(statusByKey.single.brackets[6][0])}. The rates themselves are unchanged.`,
  },
  {
    q: "How much tax does a $100,000 salary owe in 2027?",
    a: `A single filer with ${money(100000)} of income takes the ${money(STANDARD_DEDUCTION_2027.single)} standard deduction, leaving ${money(100000 - STANDARD_DEDUCTION_2027.single)} of taxable income and ${money(ordinaryTax2027(100000 - STANDARD_DEDUCTION_2027.single, "single"))} of federal income tax, about ${((ordinaryTax2027(100000 - STANDARD_DEDUCTION_2027.single, "single") / 100000) * 100).toFixed(1)}% of the salary. A married couple filing jointly owes ${money(ordinaryTax2027(100000 - STANDARD_DEDUCTION_2027.married, "married"))}.`,
  },
  {
    q: "Do the 2027 brackets apply to my paycheck in 2027?",
    a: "Your employer withholds using the IRS percentage method tables for 2027, which are built from these brackets but are not the same table. Your annual tax is settled on the 2027 return filed in 2028, so a raise or a mid-year job change can move you between brackets partway through the year.",
  },
  {
    q: "What is the difference between marginal and effective tax rate?",
    a: "The marginal rate is the rate on your last dollar of taxable income, the bracket you land in. The effective rate is total tax divided by income. A single filer with $100,000 in 2027 is in the 22% bracket but pays about 12.9% of the salary in federal income tax, because the lower brackets still apply to the first dollars.",
  },
];

export default function TaxBrackets2027Page() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    mainEntityOfPage: { "@type": "WebPage", "@id": CANONICAL },
    author: { "@type": "Organization", name: "Paycheck Calculator Editorial Team" },
    publisher: { "@type": "Organization", name: "Paycheck Atlas" },
    datePublished: "2026-11-29",
    dateModified: "2026-11-29",
  };
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "2027 Tax Bracket Calculator",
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
      { "@type": "ListItem", position: 2, name: "Tax years", item: "https://www.paycheckscalculator.org/standard-deduction-2026" },
      { "@type": "ListItem", position: 3, name: "2027 Tax Brackets", item: CANONICAL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">2027 FEDERAL TAX</div>
        <h1>2027 Tax Brackets</h1>
        <div className="hero-intro">
          <p>
            The 2027 federal income tax brackets run from 10% to 37%. For single filers the 12% rate applies above{" "}
            {money(BRACKETS_2027.single[1][0])} of taxable income, the 22% rate above {money(BRACKETS_2027.single[2][0])}{" "}
            and the top 37% rate above {money(BRACKETS_2027.single[6][0])}. Married couples filing jointly reach the same
            rates at roughly twice those thresholds.
          </p>
        </div>
        <TaxBrackets2027Calculator />
        <div className="hero-more">
          <p>
            Figures come from {REV_PROC_2027.label}, published November 5, 2026. The brackets apply to taxable income,
            which is your income after the {money(STANDARD_DEDUCTION_2027.single)} standard deduction for a single
            filer or {money(STANDARD_DEDUCTION_2027.married)} for a joint return.
          </p>
        </div>
        <div className="trust-row">
          <span>{REV_PROC_2027.label}</span>
          <span>All four filing statuses</span>
          <span>Tax on any income</span>
        </div>
      </section>

      <article className="long-seo" id="rates">
        <p className="kicker">THE RATE TABLE</p>
        <h2>2027 Federal Income Tax Brackets and Rates</h2>
        <section>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rate</th>
                  {ORDER.map(s => <th key={s.key}>{s.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {RATES.map((rate, i) => (
                  <tr key={rate}>
                    <td><strong>{Math.round(rate * 100)}%</strong></td>
                    {ORDER.map(s => (
                      <td key={s.key}>{rangeText(BRACKETS_2027[s.key][i][0], topBound(s.key, i))}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Thresholds were indexed for inflation by about 3.2% on average, while the seven rates stayed where they
            were. Married filing separately uses exactly half of each joint threshold, so the same salary taxed on a
            separate return can reach the 37% rate at {money(BRACKETS_2027.separate[6][0])} instead of{" "}
            {money(BRACKETS_2027.married[6][0])}.
          </p>
          <p>
            These are ordinary-income rates. Long-term capital gains and qualified dividends use their own{" "}
            <a className="text-link" href="/capital-gains-tax-rate-2026">0%, 15% and 20% brackets</a>, and the 3.8% net
            investment income tax can apply on top.
          </p>
        </section>
      </article>

      <article className="long-seo" id="married-filing-jointly">
        <p className="kicker">MARRIED FILING JOINTLY</p>
        <h2>2027 Tax Brackets for Married Filing Jointly</h2>
        <section>
          <p>
            A joint return has its own {money(STANDARD_DEDUCTION_2027.married)} standard deduction and thresholds that
            are exactly double the single ones from the 10% bracket through the 35% bracket. The 10% rate covers{" "}
            {money(BRACKETS_2027.married[1][0])} of taxable income, the 22% rate starts at{" "}
            {money(BRACKETS_2027.married[2][0])} and the 35% rate starts at {money(BRACKETS_2027.married[5][0])}.
          </p>
          <p>
            The 37% bracket is the one place the doubling stops: it starts at{" "}
            {money(BRACKETS_2027.married[6][0])} for a couple, not the{" "}
            {money(BRACKETS_2027.single[6][0] * 2)} that double the single threshold would produce. Two earners with
            very high incomes can therefore pay slightly more on a joint return than they would filing separately, but
            most couples still come out ahead jointly because of the wider lower brackets and the larger standard
            deduction.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Taxable income (joint)</th><th>Rate on the last dollar</th><th>Tax at the top of the bracket</th></tr></thead>
              <tbody>
                {BRACKETS_2027.married.map(([lower, rate], i) => {
                  const upper = topBound("married", i);
                  return (
                    <tr key={rate}>
                      <td>{rangeText(lower, upper)}</td>
                      <td>{Math.round(rate * 100)}%</td>
                      <td>{upper === null ? "—" : money(ordinaryTax2027(upper, "married"))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            Use the calculator above with the married filing jointly status to run your own income, or see the{" "}
            <a className="text-link" href="/2027-standard-deduction">2027 standard deduction</a> page for the joint
            deduction with children and a spouse who is 65 or older.
          </p>
        </section>
      </article>

      <article className="long-seo" id="what-you-pay">
        <p className="kicker">WORKED EXAMPLES</p>
        <h2>What You Actually Pay at $50,000 to $150,000 in 2027</h2>
        <section>
          <p>
            Each figure below is federal income tax only: income minus the 2027 standard deduction for that filing
            status, run through the 2027 rate schedule, before credits and before FICA. The percentage is the effective
            rate on the full salary.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Income</th>
                  {ORDER.map(s => <th key={s.key}>{s.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {examples.map(row => (
                  <tr key={row.income}>
                    <td><strong>{money(row.income)}</strong></td>
                    {row.rows.map(cell => (
                      <td key={cell.key}>
                        {money(cell.tax)}
                        <br />
                        <small style={{ color: "#7a8a98" }}>{(cell.rate * 100).toFixed(1)}%</small>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The 22% bracket does most of the work for middle incomes: a single filer on {money(100000)} pays{" "}
            {money(ordinaryTax2027(100000 - STANDARD_DEDUCTION_2027.single, "single"))}, which is{" "}
            {((ordinaryTax2027(100000 - STANDARD_DEDUCTION_2027.single, "single") / 100000) * 100).toFixed(1)}% of the
            salary, not 22%. Social Security and Medicare add 7.65% on top, and those are what turn gross pay into the
            number on a paycheck: run a full{" "}
            <a className="text-link" href="/paycheck-taxes">paycheck calculation</a> for the take-home figure.
          </p>
        </section>
      </article>

      <article className="long-seo" id="vs-2026">
        <p className="kicker">YEAR OVER YEAR</p>
        <h2>2027 vs 2026 Tax Brackets</h2>
        <section>
          <p>
            Rates did not change between the two years. Every threshold moved up, so the same salary lands in a lower
            bracket than it would have in 2026. The standard deduction rose to{" "}
            {money(STANDARD_DEDUCTION_2027.single)} for single filers and{" "}
            {money(STANDARD_DEDUCTION_2027.married)} for joint filers.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rate</th>
                  <th>Single {YEAR - 1}</th>
                  <th>Single {YEAR}</th>
                  <th>Joint {YEAR - 1}</th>
                  <th>Joint {YEAR}</th>
                </tr>
              </thead>
              <tbody>
                {BRACKETS_2027.single.map(([lower, rate], i) => (
                  <tr key={rate}>
                    <td><strong>{Math.round(rate * 100)}%</strong></td>
                    <td>{money(statusByKey.single.brackets[i][0])}</td>
                    <td>{money(lower)}</td>
                    <td>{money(statusByKey.married.brackets[i][0])}</td>
                    <td>{money(BRACKETS_2027.married[i][0])}</td>
                  </tr>
                ))}
                <tr className="rate-total">
                  <td><strong>Standard deduction</strong></td>
                  <td>{money(STANDARD_DEDUCTION_2026.single)}</td>
                  <td>{money(STANDARD_DEDUCTION_2027.single)}</td>
                  <td>{money(STANDARD_DEDUCTION_2026.married)}</td>
                  <td>{money(STANDARD_DEDUCTION_2027.married)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The table reads as &ldquo;the rate starts here&rdquo;: {money(statusByKey.single.brackets[2][0])} was the
            start of the 22% bracket for a single filer in {YEAR - 1}, and it is{" "}
            {money(BRACKETS_2027.single[2][0])} for {YEAR}.
          </p>
        </section>
      </article>

      <article className="long-seo" id="release-date">
        <p className="kicker">RELEASE DATE</p>
        <h2>When Will the 2027 Tax Brackets Be Released?</h2>
        <section>
          <p>
            <strong>The 2027 brackets were released on November 5, 2026.</strong> The IRS published them in{" "}
            {REV_PROC_2027.label}, together with the standard deduction, the alternative minimum tax exemption and
            roughly 70 other inflation-adjusted figures. The retirement-plan limits followed on November 12, 2026 in
            Notice 2026-66.
          </p>
          <p>
            That timing is the pattern to expect each year: the inflation adjustments land in late October or early
            November, roughly ten weeks before the tax year starts, and the new withholding tables follow in December
            so employers can use them from the first January paycheck. The 2028 brackets should appear in the fall of
            2027.
          </p>
          <p>
            Until then, 2026 withholding continues to apply to 2026 pay, and the 2027 brackets only reach a paycheck
            through the updated W-4 tables in January. If you want to see how the 2027 numbers change a specific
            paycheck, the{" "}
            <a className="text-link" href="/401k-paycheck-impact-calculator">401(k) paycheck impact calculator</a>{" "}
            covers the pre-tax side and the <a className="text-link" href="/tax-table-2026">2026 tax table</a> covers
            the year that is closing.
          </p>
        </section>
      </article>

      <div className="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>2027 Tax Brackets FAQ</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">SOURCES</p>
        <h3>Where these 2027 figures come from</h3>
        <section>
          <p>
            2027 rate schedules, standard deduction and other inflation adjustments:{" "}
            <a className="text-link" href={REV_PROC_2027.url} target="_blank" rel="noopener noreferrer">
              {REV_PROC_2027.label}
            </a>{" "}
            §3.01, announced in{" "}
            <a className="text-link" href={IR_2027.url} target="_blank" rel="noopener noreferrer">{IR_2027.label}</a>.
            {YEAR - 1} thresholds are from Rev. Proc. 2025-32.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> a planning reference, not tax advice. Figures are federal income tax only and
            ignore credits, adjustments and state tax. Taxable income is gross income minus the standard deduction:
            {" "}{money2(STANDARD_DEDUCTION_2027.single)} for a single filer,{" "}
            {money2(STANDARD_DEDUCTION_2027.married)} on a joint return.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Amounts current for tax year {YEAR}</small></p>
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}
