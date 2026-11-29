import type { Metadata } from "next";
import TaxTableLookup from "../components/TaxTableLookup";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import WorksheetCluster from "../components/WorksheetCluster";
import { capitalGains, money, money2, ordinaryTax, statusByKey, taxTableRow, type FilingStatusKey } from "../lib/qualifiedDividends";
import { REV_PROC, YEAR } from "../lib/taxYear2026";

const PATH = "/tax-table-2026";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const single = statusByKey.single;
const married = statusByKey.married;
const TITLE = `Tax Table ${YEAR}: Federal Income Tax by Filing Status`;

const ORDER: FilingStatusKey[] = ["single", "married", "separate", "head"];
const HEADS = ["Single", "Married filing jointly", "Married filing separately", "Head of household"];

const EXCERPT = Array.from({ length: 19 }, (_, i) => (i + 1) * 5000).map(from => ({
  from,
  to: from + 50,
  taxes: ORDER.map(k => taxTableRow(from, statusByKey[k])!.tax),
}));

const EX_INCOME = 53900;
const exRow = taxTableRow(EX_INCOME, single)!;
const exMarried = taxTableRow(EX_INCOME, married)!;
const exExact = ordinaryTax(EX_INCOME, single);
const at50k = taxTableRow(50000, single)!;

const DESCRIPTION = `Tax table ${YEAR} for Form 1040: look up federal income tax on any taxable income under $100,000, for every filing status. At $50,000 a single filer owes ${money(at50k.tax)}.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "article" },
};

const faqs = [
  {
    q: `What is the ${YEAR} tax table?`,
    a: `The table in the Form 1040 instructions that gives the tax on taxable income under $100,000. Each row covers a $50 range (narrower at the very bottom) and shows the tax for single, married filing jointly, married filing separately and head of household filers, so you can read your tax instead of working through the brackets.`,
  },
  {
    q: `When will the IRS release the ${YEAR} tax table?`,
    a: `It is printed in the ${YEAR} Form 1040 instructions, which the IRS publishes around the end of ${YEAR} for returns filed in ${YEAR + 1}. The amounts here are calculated from the ${YEAR} rate schedules in ${REV_PROC.label} using the same midpoint method, so they match the official table.`,
  },
  {
    q: `I'm filing my ${YEAR - 1} return. Is this the right table?`,
    a: `No. A ${YEAR - 1} return uses the ${YEAR - 1} Tax Table in the ${YEAR - 1} Form 1040 instructions. The table on this page is for tax year ${YEAR}, the return due in April ${YEAR + 1}, and for estimating ${YEAR} withholding.`,
  },
  {
    q: "Is the tax table based on gross income?",
    a: `No, on taxable income: Form 1040 line 15, after the standard or itemized deduction. A single filer earning ${money(EX_INCOME + single.standardDeduction)} with the ${money(single.standardDeduction)} standard deduction looks up ${money(EX_INCOME)}.`,
  },
  {
    q: "Why is the tax table a few dollars different from a bracket calculator?",
    a: `The table taxes the midpoint of each $50 row and rounds to the dollar. At ${money(EX_INCOME)} the table shows ${money(exRow.tax)} while the exact bracket math gives ${money2(exExact)}. Use the table figure on your return.`,
  },
  {
    q: "What if my taxable income is $100,000 or more?",
    a: "The Tax Table stops below $100,000. From there you use the Tax Computation Worksheet, which gives the exact bracket result: income times your top rate, minus a fixed subtraction amount.",
  },
];

export default function TaxTablePage() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    mainEntityOfPage: { "@type": "WebPage", "@id": CANONICAL },
    author: { "@type": "Organization", name: "Paycheck Calculator Editorial Team" },
    publisher: { "@type": "Organization", name: "Paycheck Atlas" },
    datePublished: "2026-11-13",
    dateModified: "2026-11-13",
  };
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${YEAR} Tax Table Lookup`,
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
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.paycheckscalculator.org/blog" },
      { "@type": "ListItem", position: 3, name: `Tax Table ${YEAR}`, item: CANONICAL },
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
        <div className="eyebrow">{YEAR} FORM 1040</div>
        <h1>Tax Table {YEAR}</h1>
        <div className="hero-intro">
          <p>
            Use the tax table {YEAR} lookup below to find your federal income tax on any taxable income under
            $100,000. Enter your
            taxable income and filing status to find your row: the lookup shows your tax plus the rows around it,
            laid out like the table in the Form 1040 instructions.
          </p>
        </div>
        <TaxTableLookup />
        <div className="hero-more">
          <p>
            Rows are calculated from the {YEAR} rate schedules in {REV_PROC.label} by taxing each row&apos;s midpoint
            and rounding to the dollar, the method the IRS uses to print the table.
          </p>
        </div>
        <div className="trust-row">
          <span>{REV_PROC.label}</span>
          <span>All four filing statuses</span>
          <span>Free lookup</span>
        </div>
      </section>

      <article className="long-seo" id="excerpt">
        <p className="kicker">{YEAR} TAX TABLE</p>
        <h2>{YEAR} Tax Table Excerpt: Tax at Every $5,000</h2>
        <section>
          <p>
            One $50 row from every $5,000 of taxable income. Use the lookup above for any other amount.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>At least</th>
                  <th>But less than</th>
                  {HEADS.map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {EXCERPT.map(r => (
                  <tr key={r.from}>
                    <td>{money(r.from)}</td>
                    <td>{money(r.to)}</td>
                    {r.taxes.map((t, i) => <td key={ORDER[i]}>{money(t)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW TO USE IT</p>
        <h2>How to Read the {YEAR} Tax Table</h2>
        <section>
          <figure className="bracket-figure">
            <img
              src="/images/tax-worksheets/tax-table-2026.svg"
              alt={`Tax table ${YEAR} example: taxable income of ${money(EX_INCOME)} falls in the ${money(exRow.from)} to ${money(exRow.to)} row, which shows ${money(exRow.tax)} of tax for a single filer`}
              width={880}
              height={380}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Find the row that contains your taxable income, then read across to your filing status.</figcaption>
          </figure>
          <ol className="checklist">
            <li>Find taxable income on Form 1040 line 15, after your standard or itemized deduction</li>
            <li>Find the row where that amount is at least the first column and less than the second</li>
            <li>Read across to the column for your filing status</li>
            <li>Enter that amount on Form 1040 line 16, unless you have qualified dividends or capital gains</li>
          </ol>
          <p>
            A single filer with {money(EX_INCOME)} of taxable income uses the {money(exRow.from)}–{money(exRow.to)}{" "}
            row and owes {money(exRow.tax)}. A married couple filing jointly with the same taxable income owes{" "}
            {money(exMarried.tax)}, because their brackets are twice as wide. Not sure of your taxable income? The{" "}
            <a className="text-link" href="/standard-deduction-2026">{YEAR} standard deduction</a> page shows what to
            subtract from AGI.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">TABLE VS BRACKETS</p>
        <h2>Tax Table vs Tax Brackets</h2>
        <section>
          <p>
            The table is built from the brackets, so both give nearly the same tax. The difference is that the table
            taxes the middle of each row. At {money(EX_INCOME)} the table shows {money(exRow.tax)}, while exact
            bracket math gives {money2(exExact)}. The gap is never more than a few dollars, and the table amount is the
            one the IRS expects on your return.
          </p>
          <p>
            For the brackets themselves, see the{" "}
            <a className="text-link" href="/tax-computation-worksheet#tax-brackets">{YEAR} federal tax brackets</a>.
            Long-term gains and qualified dividends are taxed at lower rates, covered on the{" "}
            <a className="text-link" href="/capital-gains-tax-rate-2026">{YEAR} capital gains tax rate</a> page.
            For next year, the <a className="text-link" href="/2027-tax-brackets">2027 tax brackets</a> and the{" "}
            <a className="text-link" href="/2027-standard-deduction">2027 standard deduction</a> are already published.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHEN IT DOESN&apos;T APPLY</p>
        <h2>When to Use Something Other Than the Tax Table</h2>
        <section>
          <ul className="checklist">
            <li><strong>$100,000 or more of taxable income:</strong> use the <a className="text-link" href="/tax-computation-worksheet">Tax Computation Worksheet</a></li>
            <li><strong>Qualified dividends or capital gains:</strong> use the <a className="text-link" href="/qualified-dividends-and-capital-gain-tax-worksheet">Qualified Dividends and Capital Gain Tax Worksheet</a>, which sends you back to the Tax Table for its ordinary-income lines</li>
            <li><strong>Estimating {YEAR} tax during the year:</strong> the <a className="text-link" href="/estimated-tax-worksheet">Estimated Tax Worksheet</a> uses the rate schedules instead</li>
          </ul>
          <p>
            <a className="text-link" href="/form-1040-line-16">Form 1040 line 16</a> explains which method applies to
            your return.
          </p>
        </section>
      </article>

      <div className="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Tax Table {YEAR} FAQ</h2>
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
            {YEAR} rate schedules:{" "}
            <a className="text-link" href={REV_PROC.url} target="_blank" rel="noopener noreferrer">{REV_PROC.label}</a>{" "}
            §3.01. Row widths and the midpoint method follow the Tax Table in the{" "}
            <a className="text-link" href={capitalGains.worksheetSource.url} target="_blank" rel="noopener noreferrer">Form 1040 instructions</a>.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> a planning reference, not tax advice. Check against the official {YEAR} Form
            1040 instructions when they are released.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Rates current for tax year {capitalGains.year}</small></p>
        </div>
      </article>

      <WorksheetCluster current={PATH} />

      <SiteFooter />
    </main>
  );
}
