import type { Metadata } from "next";
import StandardDeductionCalculator from "../components/StandardDeductionCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import WorksheetCluster from "../components/WorksheetCluster";
import { capitalGains, money, statusByKey, taxTableRow, type FilingStatusKey } from "../lib/qualifiedDividends";
import {
  AGED_OR_BLIND,
  DEPENDENT_STANDARD_DEDUCTION,
  REV_PROC,
  SENIOR_DEDUCTION,
  SENIOR_FACT_SHEET,
  STANDARD_DEDUCTION_2025,
  YEAR,
  standardDeduction,
} from "../lib/taxYear2026";
import { STANDARD_DEDUCTION_2027 } from "../lib/taxYear2027";

const PATH = "/standard-deduction-2026";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const single = statusByKey.single;
const married = statusByKey.married;
const head = statusByKey.head;
const separate = statusByKey.separate;
const TITLE = `Standard Deduction ${YEAR}: By Filing Status, 65+ & Dependents`;
const DESCRIPTION = `Standard deduction ${YEAR}: ${money(single.standardDeduction)} single, ${money(married.standardDeduction)} married filing jointly, ${money(head.standardDeduction)} head of household, plus extra for 65+ and blind filers. Free calculator.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "article" },
};

const ROWS: { key: FilingStatusKey; label: string }[] = [
  { key: "single", label: "Single" },
  { key: "married", label: "Married filing jointly / surviving spouse" },
  { key: "separate", label: "Married filing separately" },
  { key: "head", label: "Head of household" },
];

const sd = (key: FilingStatusKey, boxes: number) =>
  standardDeduction({ status: statusByKey[key], boxes, dependent: false, earnedIncome: 0 }).total;

const AGED_EXAMPLES = [
  { who: "Single, 65 or older", value: sd("single", 1) },
  { who: "Single, 65 or older and blind", value: sd("single", 2) },
  { who: "Head of household, 65 or older", value: sd("head", 1) },
  { who: "Married filing jointly, one spouse 65+", value: sd("married", 1) },
  { who: "Married filing jointly, both 65+", value: sd("married", 2) },
  { who: "Married filing jointly, both 65+ and both blind", value: sd("married", 4) },
  { who: "Married filing separately, 65 or older", value: sd("separate", 1) },
];

const depSd = (earned: number) =>
  standardDeduction({ status: single, boxes: 0, dependent: true, earnedIncome: earned }).base;
const DEP_EXAMPLES = [0, 800, 6000, 12000, 20000].map(earned => ({ earned, value: depSd(earned) }));

// From AGI to tax: single filer with $70,000 of AGI.
const EX_AGI = 70000;
const exTaxable = EX_AGI - single.standardDeduction;
const exRow = taxTableRow(exTaxable, single)!;

const faqs = [
  {
    q: `What is the standard deduction for ${YEAR}?`,
    a: `${money(single.standardDeduction)} for single filers and married people filing separately, ${money(married.standardDeduction)} for married couples filing jointly and qualifying surviving spouses, and ${money(head.standardDeduction)} for heads of household. These apply to the ${YEAR} return you file in ${YEAR + 1}.`,
  },
  {
    q: `How much is the standard deduction for seniors over 65 in ${YEAR}?`,
    a: `Add ${money(AGED_OR_BLIND.unmarried)} if you are single or head of household, or ${money(AGED_OR_BLIND.married)} per spouse 65 or older if married. A single filer 65+ gets ${money(sd("single", 1))}; a married couple both 65+ gets ${money(sd("married", 2))}. The separate ${money(SENIOR_DEDUCTION.amount)} senior deduction comes on top, subject to an income phase-out.`,
  },
  {
    q: `Did the standard deduction go up in ${YEAR}?`,
    a: `Yes. It rose ${money(single.standardDeduction - STANDARD_DEDUCTION_2025.single)} for single filers (from ${money(STANDARD_DEDUCTION_2025.single)}), ${money(married.standardDeduction - STANDARD_DEDUCTION_2025.married)} for joint filers and ${money(head.standardDeduction - STANDARD_DEDUCTION_2025.head)} for heads of household, from the annual inflation adjustment.`,
  },
  {
    q: "What is the standard deduction if someone can claim me as a dependent?",
    a: `The greater of ${money(DEPENDENT_STANDARD_DEDUCTION.minimum)} or your earned income plus ${money(DEPENDENT_STANDARD_DEDUCTION.earnedIncomeAdd)}, but never more than the regular amount for your filing status. A teenager who earned $6,000 from a summer job has a ${money(depSd(6000))} standard deduction.`,
  },
  {
    q: "Should I take the standard deduction or itemize?",
    a: "Take whichever is larger. Itemizing only helps if mortgage interest, state and local taxes, charitable gifts and other itemized deductions add up to more than your standard deduction. Most filers come out ahead with the standard deduction.",
  },
  {
    q: "Who cannot take the standard deduction?",
    a: "A married person filing separately whose spouse itemizes, a nonresident alien or dual-status alien (with limited exceptions), and anyone filing a short-year return because of a change in accounting period.",
  },
];

export default function StandardDeductionPage() {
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
    name: `${YEAR} Standard Deduction Calculator`,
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
      { "@type": "ListItem", position: 3, name: `Standard Deduction ${YEAR}`, item: CANONICAL },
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
        <div className="eyebrow">{YEAR} FEDERAL TAX</div>
        <h1>Standard Deduction {YEAR}</h1>
        <div className="hero-intro">
          <p>
            The standard deduction {YEAR} amounts are {money(single.standardDeduction)} for single filers,{" "}
            {money(married.standardDeduction)} for married couples filing jointly and {money(head.standardDeduction)}{" "}
            for heads of household. People 65 or older or blind get more, and dependents get less. Check the boxes
            that apply to see your exact amount.
          </p>
        </div>
        <StandardDeductionCalculator />
        <div className="hero-more">
          <p>
            Amounts come from {REV_PROC.label} §3.14, the IRS inflation adjustments for tax year {YEAR}. Your standard
            deduction is subtracted from adjusted gross income to get the taxable income your tax is figured on.
            Planning next year instead? The <a className="text-link" href="/2027-standard-deduction">2027 standard
            deduction</a> is {money(STANDARD_DEDUCTION_2027.single)} single and {money(STANDARD_DEDUCTION_2027.married)} joint,
            with the matching <a className="text-link" href="/2027-tax-brackets">2027 tax brackets</a>.
          </p>
        </div>
        <div className="trust-row">
          <span>{REV_PROC.label}</span>
          <span>65+, blind and dependents</span>
          <span>Free calculator</span>
        </div>
      </section>

      <article className="long-seo" id="by-filing-status">
        <p className="kicker">BY FILING STATUS</p>
        <h2>{YEAR} Standard Deduction by Filing Status</h2>
        <section>
          <figure className="bracket-figure">
            <img
              src="/images/tax-worksheets/standard-deduction-2026.svg"
              alt={`Standard deduction ${YEAR} chart: ${money(single.standardDeduction)} single, ${money(head.standardDeduction)} head of household, ${money(married.standardDeduction)} married filing jointly, with the extra amount for age 65+`}
              width={880}
              height={380}
              loading="lazy"
              decoding="async"
            />
            <figcaption>The orange segment is the additional amount for taxpayers 65 or older.</figcaption>
          </figure>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Filing status</th><th>{YEAR}</th><th>{YEAR - 1}</th><th>Change</th></tr></thead>
              <tbody>
                {ROWS.map(({ key, label }) => (
                  <tr key={key}>
                    <td><strong>{label}</strong></td>
                    <td>{money(statusByKey[key].standardDeduction)}</td>
                    <td>{money(STANDARD_DEDUCTION_2025[key])}</td>
                    <td>+{money(statusByKey[key].standardDeduction - STANDARD_DEDUCTION_2025[key])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Your filing status on December 31 decides which amount you get. A qualifying surviving spouse uses the
            joint amount for the two years after the year a spouse dies, provided a dependent child lives with them.
          </p>
        </section>
      </article>

      <article className="long-seo" id="age-65-blind">
        <p className="kicker">AGE 65+ AND BLIND</p>
        <h2>Additional Standard Deduction for 65 and Older or Blind</h2>
        <section>
          <p>
            Each condition adds {money(AGED_OR_BLIND.unmarried)} for single filers and heads of household, or{" "}
            {money(AGED_OR_BLIND.married)} per person for married filers. A married couple can claim it up to four
            times: once each for age and once each for blindness. You count as 65 if you were born before January 2,{" "}
            {YEAR - 64}.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Situation</th><th>{YEAR} standard deduction</th></tr></thead>
              <tbody>
                {AGED_EXAMPLES.map(e => (
                  <tr key={e.who}><td>{e.who}</td><td>{money(e.value)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo" id="senior-deduction">
        <p className="kicker">NEW FOR {SENIOR_DEDUCTION.firstYear}–{SENIOR_DEDUCTION.lastYear}</p>
        <h2>The {money(SENIOR_DEDUCTION.amount)} Senior Deduction</h2>
        <section>
          <p>
            For {SENIOR_DEDUCTION.firstYear} through {SENIOR_DEDUCTION.lastYear}, anyone 65 or older by the end of the
            year can deduct an extra {money(SENIOR_DEDUCTION.amount)}, or {money(SENIOR_DEDUCTION.amount * 2)} for a
            married couple who both qualify. It is separate from the standard deduction, so you get it whether you
            take the standard deduction or itemize.
          </p>
          <ul className="checklist">
            <li>Phases out above modified AGI of {money(SENIOR_DEDUCTION.phaseOutSingle)} ({money(SENIOR_DEDUCTION.phaseOutJoint)} for joint filers)</li>
            <li>Married couples must file jointly to claim it</li>
            <li>Each qualifying person needs a Social Security number on the return</li>
            <li>Stacks with the {money(AGED_OR_BLIND.unmarried)} / {money(AGED_OR_BLIND.married)} age-65 addition above</li>
          </ul>
          <p>
            A single filer aged 70 with modified AGI under {money(SENIOR_DEDUCTION.phaseOutSingle)} can deduct{" "}
            {money(sd("single", 1))} + {money(SENIOR_DEDUCTION.amount)} = {money(sd("single", 1) + SENIOR_DEDUCTION.amount)}{" "}
            before any tax applies.
          </p>
        </section>
      </article>

      <article className="long-seo" id="dependents">
        <p className="kicker">DEPENDENTS</p>
        <h2>Standard Deduction for Dependents in {YEAR}</h2>
        <section>
          <p>
            If someone else can claim you as a dependent, your standard deduction is the greater of{" "}
            {money(DEPENDENT_STANDARD_DEDUCTION.minimum)} or your earned income plus{" "}
            {money(DEPENDENT_STANDARD_DEDUCTION.earnedIncomeAdd)}, capped at the regular amount for your filing status.
            Unearned income such as interest does not raise it.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Earned income</th><th>Standard deduction (single dependent)</th></tr></thead>
              <tbody>
                {DEP_EXAMPLES.map(e => (
                  <tr key={e.earned}><td>{money(e.earned)}</td><td>{money(e.value)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo" id="itemize">
        <p className="kicker">STANDARD OR ITEMIZED</p>
        <h2>Standard Deduction vs Itemized Deductions</h2>
        <section>
          <p>
            You take one or the other, whichever is larger. Itemized deductions go on Schedule A and mainly cover:
          </p>
          <ul className="checklist">
            <li>Mortgage interest on a main or second home</li>
            <li>State and local income, sales and property taxes, up to the SALT cap</li>
            <li>Charitable contributions</li>
            <li>Medical and dental costs above 7.5% of AGI</li>
          </ul>
          <p>
            A married couple needs more than {money(married.standardDeduction)} of these before itemizing pays off.
            If you are married filing separately and your spouse itemizes, you must itemize as well, even if your
            itemized total is lower.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">NEXT STEP</p>
        <h2>From Standard Deduction to Your Tax</h2>
        <section>
          <p>
            Subtract the standard deduction from AGI and the result is taxable income, Form 1040 line 15. A single
            filer with {money(EX_AGI)} of AGI has {money(EX_AGI)} − {money(single.standardDeduction)} ={" "}
            {money(exTaxable)} of taxable income. The{" "}
            <a className="text-link" href="/tax-table-2026">{YEAR} Tax Table</a> row for {money(exRow.from)} to{" "}
            {money(exRow.to)} shows {money(exRow.tax)} of tax.
          </p>
          <p>
            At $100,000 of taxable income or more, use the{" "}
            <a className="text-link" href="/tax-computation-worksheet">Tax Computation Worksheet</a> instead. Gains and
            dividends get lower rates: see the <a className="text-link" href="/capital-gains-tax-rate-2026">{YEAR}
            capital gains tax rates</a>.
          </p>
        </section>
      </article>

      <div className="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Standard Deduction {YEAR} FAQ</h2>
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
            {YEAR} standard deduction, age-and-blindness and dependent amounts:{" "}
            <a className="text-link" href={REV_PROC.url} target="_blank" rel="noopener noreferrer">{REV_PROC.label}</a>{" "}
            §3.14. Senior deduction rules:{" "}
            <a className="text-link" href={SENIOR_FACT_SHEET.url} target="_blank" rel="noopener noreferrer">{SENIOR_FACT_SHEET.label}</a>.
            {" "}{YEAR - 1} amounts are those set by Public Law 119-21.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> a planning reference, not tax advice. Amounts are for tax year {YEAR}.
            {" "}Separate-return rules: {money(separate.standardDeduction)} applies only if your spouse does not itemize.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Amounts current for tax year {capitalGains.year}</small></p>
        </div>
      </article>

      <WorksheetCluster current={PATH} />

      <SiteFooter />
    </main>
  );
}
