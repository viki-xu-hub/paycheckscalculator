import type { Metadata } from "next";
import StandardDeduction2027Calculator from "../components/StandardDeduction2027Calculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { money, money2 } from "../lib/qualifiedDividends";
import {
  AGED_OR_BLIND_2027,
  DEPENDENT_STANDARD_DEDUCTION_2027,
  IR_2027,
  REV_PROC_2027,
  SENIOR_DEDUCTION_2027,
  STANDARD_DEDUCTION_2026,
  STANDARD_DEDUCTION_2027,
  ordinaryTax2027,
  standardDeduction2027,
} from "../lib/taxYear2027";

const PATH = "/2027-standard-deduction";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const YEAR = 2027;

const TITLE = `Standard Deduction 2027: ${money(STANDARD_DEDUCTION_2027.single)} Single, ${money(STANDARD_DEDUCTION_2027.married)} Joint`;
const DESCRIPTION = `The 2027 standard deduction is ${money(STANDARD_DEDUCTION_2027.single)} for single filers, ${money(STANDARD_DEDUCTION_2027.married)} married filing jointly, ${money(STANDARD_DEDUCTION_2027.head)} head of household and ${money(STANDARD_DEDUCTION_2027.separate)} married filing separately, plus ${money(AGED_OR_BLIND_2027.unmarried)} extra at 65+. Free calculator.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "article" },
};

const ROWS: { key: "single" | "married" | "separate" | "head"; label: string }[] = [
  { key: "single", label: "Single" },
  { key: "married", label: "Married filing jointly / surviving spouse" },
  { key: "separate", label: "Married filing separately" },
  { key: "head", label: "Head of household" },
];

const sd = (key: "single" | "married" | "separate" | "head", boxes: number) =>
  standardDeduction2027({ key, boxes, dependent: false, earnedIncome: 0 }).total;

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
  standardDeduction2027({ key: "single", boxes: 0, dependent: true, earnedIncome: earned }).base;
const DEP_EXAMPLES = [0, 1000, 6000, 12000, 20000].map(earned => ({ earned, value: depSd(earned) }));

// AGI to tax, single filer with $70,000 of AGI.
const EX_AGI = 70000;
const exTaxable = EX_AGI - STANDARD_DEDUCTION_2027.single;
const exTax = ordinaryTax2027(exTaxable, "single");

const seniorSingle = sd("single", 1) + SENIOR_DEDUCTION_2027.amount;
const seniorCouple = sd("married", 2) + SENIOR_DEDUCTION_2027.amount * 2;

const faqs = [
  {
    q: "What is the standard deduction for 2027?",
    a: `${money(STANDARD_DEDUCTION_2027.single)} for single filers and married people filing separately, ${money(STANDARD_DEDUCTION_2027.married)} for married couples filing jointly and qualifying surviving spouses, and ${money(STANDARD_DEDUCTION_2027.head)} for heads of household. These are the amounts on the 2027 return you file in early 2028.`,
  },
  {
    q: "How much did the standard deduction go up for 2027?",
    a: `It rose ${money(STANDARD_DEDUCTION_2027.single - STANDARD_DEDUCTION_2026.single)} for single filers to ${money(STANDARD_DEDUCTION_2027.single)}, ${money(STANDARD_DEDUCTION_2027.married - STANDARD_DEDUCTION_2026.married)} for joint filers to ${money(STANDARD_DEDUCTION_2027.married)}, and ${money(STANDARD_DEDUCTION_2027.head - STANDARD_DEDUCTION_2026.head)} for heads of household to ${money(STANDARD_DEDUCTION_2027.head)}. The IRS applied its annual inflation adjustment in ${REV_PROC_2027.label.replace("IRS ", "")}.`,
  },
  {
    q: "How much extra does a filer 65 or older get in 2027?",
    a: `Add ${money(AGED_OR_BLIND_2027.unmarried)} if you are single or a head of household, or ${money(AGED_OR_BLIND_2027.married)} per spouse who is 65 or older or blind. A single filer 65+ gets ${money(sd("single", 1))}; a married couple where both are 65+ gets ${money(sd("married", 2))}. The separate ${money(SENIOR_DEDUCTION_2027.amount)} senior deduction is added on top of that, subject to an income phase-out.`,
  },
  {
    q: "What is the 2027 standard deduction for a dependent?",
    a: `The greater of ${money(DEPENDENT_STANDARD_DEDUCTION_2027.minimum)} or the dependent's earned income plus ${money(DEPENDENT_STANDARD_DEDUCTION_2027.earnedIncomeAdd)}, and never more than the regular amount for their filing status. A student with ${money(6000)} of wages from a summer job gets ${money(depSd(6000))}.`,
  },
  {
    q: "Is the senior deduction still available in 2027?",
    a: `Yes. The extra ${money(SENIOR_DEDUCTION_2027.amount)} deduction for people 65 and older runs from ${SENIOR_DEDUCTION_2027.firstYear} through ${SENIOR_DEDUCTION_2027.lastYear}. It phases out above ${money(SENIOR_DEDUCTION_2027.phaseOutSingle)} of modified AGI for single filers and ${money(SENIOR_DEDUCTION_2027.phaseOutJoint)} for joint filers, and a married couple must file jointly to claim it.`,
  },
  {
    q: "Does the 2027 standard deduction apply to my 2026 paycheck?",
    a: "No. Your employer withholds tax on 2026 pay using the 2026 withholding tables. The 2027 standard deduction shows up on your 2027 return, filed in early 2028, and in the updated W-4 withholding tables your employer uses from January 2027.",
  },
  {
    q: "Should I take the standard deduction or itemize in 2027?",
    a: `Take whichever is larger. Itemizing only wins if your mortgage interest, state and local taxes, charitable gifts and medical costs above 7.5% of AGI add up to more than ${money(STANDARD_DEDUCTION_2027.married)} for a joint return or ${money(STANDARD_DEDUCTION_2027.single)} for a single return. Most filers take the standard deduction.`,
  },
];

export default function StandardDeduction2027Page() {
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
    name: "2027 Standard Deduction Calculator",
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
      { "@type": "ListItem", position: 3, name: "Standard Deduction 2027", item: CANONICAL },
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
        <h1>Standard Deduction {YEAR}</h1>
        <div className="hero-intro">
          <p>
            The 2027 standard deduction is {money(STANDARD_DEDUCTION_2027.single)} for single filers,{" "}
            {money(STANDARD_DEDUCTION_2027.married)} for married couples filing jointly,{" "}
            {money(STANDARD_DEDUCTION_2027.head)} for heads of household and{" "}
            {money(STANDARD_DEDUCTION_2027.separate)} for married people filing separately. Filers 65 or older or
            blind get more, and dependents get less.
          </p>
        </div>
        <StandardDeduction2027Calculator />
        <div className="hero-more">
          <p>
            Amounts come from {REV_PROC_2027.label}, the IRS inflation adjustments released on November 5, 2026. Your
            standard deduction is subtracted from adjusted gross income to get the taxable income your tax is figured
            on.
          </p>
        </div>
        <div className="trust-row">
          <span>{REV_PROC_2027.label}</span>
          <span>65+, blind and dependents</span>
          <span>Free calculator</span>
        </div>
      </section>

      <article className="long-seo" id="amounts">
        <p className="kicker">AT A GLANCE</p>
        <h2>2027 Standard Deduction by Filing Status</h2>
        <section>
          <div className="amount-cards">
            {ROWS.map(({ key, label }) => (
              <div className="amount-card" key={key}>
                <span>{label}</span>
                <strong>{money(STANDARD_DEDUCTION_2027[key])}</strong>
                <small>
                  +{money(STANDARD_DEDUCTION_2027[key] - STANDARD_DEDUCTION_2026[key])} vs {YEAR - 1}
                </small>
              </div>
            ))}
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Filing status</th><th>{YEAR}</th><th>{YEAR - 1}</th><th>Change</th></tr></thead>
              <tbody>
                {ROWS.map(({ key, label }) => (
                  <tr key={key}>
                    <td><strong>{label}</strong></td>
                    <td>{money(STANDARD_DEDUCTION_2027[key])}</td>
                    <td>{money(STANDARD_DEDUCTION_2026[key])}</td>
                    <td>+{money(STANDARD_DEDUCTION_2027[key] - STANDARD_DEDUCTION_2026[key])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Your filing status on December 31, 2027 decides which amount you get. A qualifying surviving spouse uses
            the joint amount for the two years after the year a spouse dies, provided a dependent child lives with
            them. These amounts are for tax year 2027, so they apply to the return you file in early 2028, not to the
            2026 return due this April.
          </p>
        </section>
      </article>

      <article className="long-seo" id="age-65-blind">
        <p className="kicker">AGE 65+ AND BLIND</p>
        <h2>Additional Standard Deduction for 65 and Older or Blind</h2>
        <section>
          <p>
            Each condition adds {money(AGED_OR_BLIND_2027.unmarried)} for single filers and heads of household, or{" "}
            {money(AGED_OR_BLIND_2027.married)} per person for married filers. A married couple can claim it up to
            four times: once each for age and once each for blindness. You count as 65 for 2027 if you were born
            before January 2, 1963.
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
        <p className="kicker">ON TOP OF THE STANDARD DEDUCTION</p>
        <h2>The {money(SENIOR_DEDUCTION_2027.amount)} Senior Deduction in 2027</h2>
        <section>
          <p>
            For {SENIOR_DEDUCTION_2027.firstYear} through {SENIOR_DEDUCTION_2027.lastYear}, anyone 65 or older by the
            end of the year can deduct an extra {money(SENIOR_DEDUCTION_2027.amount)}, or{" "}
            {money(SENIOR_DEDUCTION_2027.amount * 2)} for a married couple who both qualify. It is separate from the
            standard deduction, so you get it whether you take the standard deduction or itemize.
          </p>
          <ul className="checklist">
            <li>Phases out above modified AGI of {money(SENIOR_DEDUCTION_2027.phaseOutSingle)} ({money(SENIOR_DEDUCTION_2027.phaseOutJoint)} for joint filers)</li>
            <li>Married couples must file jointly to claim it</li>
            <li>Each qualifying person needs a Social Security number on the return</li>
            <li>Stacks with the {money(AGED_OR_BLIND_2027.unmarried)} / {money(AGED_OR_BLIND_2027.married)} age-65 addition above</li>
            <li>Scheduled to expire after {SENIOR_DEDUCTION_2027.lastYear}</li>
          </ul>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Filer 65 or older</th><th>Standard deduction</th><th>Senior deduction</th><th>Total offset</th></tr></thead>
              <tbody>
                <tr>
                  <td>Single, 65+</td>
                  <td>{money(sd("single", 1))}</td>
                  <td>{money(SENIOR_DEDUCTION_2027.amount)}</td>
                  <td><strong>{money(seniorSingle)}</strong></td>
                </tr>
                <tr>
                  <td>Married filing jointly, both 65+</td>
                  <td>{money(sd("married", 2))}</td>
                  <td>{money(SENIOR_DEDUCTION_2027.amount * 2)}</td>
                  <td><strong>{money(seniorCouple)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            A single filer aged 70 with modified AGI under {money(SENIOR_DEDUCTION_2027.phaseOutSingle)} can shelter{" "}
            {money(seniorSingle)} of income before federal income tax applies. A couple who are both 65 can shelter{" "}
            {money(seniorCouple)}.
          </p>
        </section>
      </article>

      <article className="long-seo" id="dependents">
        <p className="kicker">DEPENDENTS</p>
        <h2>Standard Deduction for Dependents in {YEAR}</h2>
        <section>
          <p>
            If someone else can claim you as a dependent, your standard deduction is the greater of{" "}
            {money(DEPENDENT_STANDARD_DEDUCTION_2027.minimum)} or your earned income plus{" "}
            {money(DEPENDENT_STANDARD_DEDUCTION_2027.earnedIncomeAdd)}, capped at the regular amount for your filing
            status. Unearned income such as interest does not raise it.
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
        <h2>Standard Deduction vs Itemized Deductions in {YEAR}</h2>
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
            A married couple needs more than {money(STANDARD_DEDUCTION_2027.married)} of these before itemizing pays
            off, and a single filer needs more than {money(STANDARD_DEDUCTION_2027.single)}. If you are married filing
            separately and your spouse itemizes, you must itemize as well, even if your itemized total is lower. Run
            both numbers in the calculator above: it compares your standard deduction with any itemized total you
            enter.
          </p>
        </section>
      </article>

      <article className="long-seo" id="agi-to-taxable">
        <p className="kicker">NEXT STEP</p>
        <h2>From Adjusted Gross Income to Taxable Income</h2>
        <section>
          <p>
            Subtract the standard deduction from AGI and the result is taxable income, Form 1040 line 15. A single
            filer with {money(EX_AGI)} of AGI has {money(EX_AGI)} − {money(STANDARD_DEDUCTION_2027.single)} ={" "}
            {money(exTaxable)} of taxable income. At the 2027 rates that is {money(exTax)} of federal income tax
            before credits, an effective rate of {((exTax / EX_AGI) * 100).toFixed(1)}% on gross income.
          </p>
          <p>
            The {" "}
            <a className="text-link" href="/2027-tax-brackets">2027 tax brackets</a> show the rate that applies to each
            slice of that taxable income, and the calculator on that page handles any income up to the top bracket.
            Compare with the <a className="text-link" href="/standard-deduction-2026">2026 standard deduction</a> if
            you are still filing the return that is due this season, or see the{" "}
            <a className="text-link" href="/401k-paycheck-impact-calculator">401(k) paycheck impact calculator</a> if
            you are planning pre-tax payroll deductions for next year.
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
        <h3>Where these 2027 figures come from</h3>
        <section>
          <p>
            2027 standard deduction, age-and-blindness and dependent amounts:{" "}
            <a className="text-link" href={REV_PROC_2027.url} target="_blank" rel="noopener noreferrer">
              {REV_PROC_2027.label}
            </a>{" "}
            §3.15, announced in{" "}
            <a className="text-link" href={IR_2027.url} target="_blank" rel="noopener noreferrer">{IR_2027.label}</a>.
            The senior deduction is statutory for 2025–2028 and is not indexed. {YEAR - 1} amounts are from Rev. Proc.
            2025-32.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> a planning reference, not tax advice. Amounts are for tax year {YEAR}, with
            returns filed in 2028. Separate-return rules: {money(STANDARD_DEDUCTION_2027.separate)} applies only if
            your spouse does not itemize.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Amounts current for tax year {YEAR} · {money2(STANDARD_DEDUCTION_2027.single)} single</small></p>
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}
