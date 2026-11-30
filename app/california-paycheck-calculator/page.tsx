import type { Metadata } from "next";
import PaycheckCalculator from "../components/PaycheckCalculator";
import TakeHomeBreakdown from "../components/TakeHomeBreakdown";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { StateSituationLinks } from "../components/StateSituationPages";
import StateIncomeModule from "../components/StateIncomeModule";
import { pct, salesTaxBySlug, salesTaxLocations, stateSalesTaxOverview } from "../lib/salesTax";

/**
 * Four city pages, chosen for geography rather than volume: the Los Angeles and
 * Orange County anchors plus the two neighbouring city pages that sit closest to
 * page one. Fifteen links on one page spread authority thin; five links give each
 * page roughly three times the weight. Every other city stays one click away on
 * /sales-tax, which is linked at the end of this block.
 */
const FEATURED_CA_SALES_TAX = [
  "los-angeles-ca",
  "orange-county-ca",
  "costa-mesa-ca",
  "torrance-ca",
] as const;

const featuredCASalesTax = FEATURED_CA_SALES_TAX.map(slug => salesTaxBySlug[slug]);
const californiaSalesTax = salesTaxLocations.filter(l => l.stateAbbr === "CA");

export const metadata: Metadata = {
  title: "California Paycheck Calculator 2026 – CA Take-Home Pay & Net Pay",
  description:
    "California paycheck calculator for 2026: estimate take-home pay after federal tax, FICA, CA state income tax and SDI. Free CA salary estimator.",
  alternates: { canonical: "/california-paycheck-calculator" },
  openGraph: {
    title: "California Paycheck Calculator 2026 – CA Take-Home Pay & Net Pay",
    description:
      "Estimate your California take-home pay with federal taxes, California state income tax, SDI, Social Security, Medicare, and payroll deductions.",
    url: "https://www.paycheckscalculator.org/california-paycheck-calculator",
    type: "website",
  },
};

export default function California() {
  const canonical = "https://www.paycheckscalculator.org/california-paycheck-calculator";

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "California Paycheck Calculator",
    url: canonical,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "Free California paycheck calculator for 2026. Estimate take-home pay after federal taxes, California state income tax, SDI, Social Security, Medicare, and payroll deductions.",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Is this the same as a California salary calculator?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Enter your annual salary and the calculator works as a California salary calculator, splitting the year into weekly, biweekly, semimonthly, or monthly paychecks and showing take-home pay for each one. A California paycheck calculator and a California salary calculator are the same tool viewed from either end \u2014 one starts from the yearly number, the other from the per-check number.",
        },
      },
      {
        "@type": "Question",
        name: "Can I use this as a California payroll calculator or pay calculator?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. The calculator applies the same 2026 payroll rules an employer uses \u2014 federal withholding, Social Security, Medicare, state withholding, and pre-tax deductions \u2014 so it works as a California payroll calculator for checking a pay stub and as a California pay calculator for hourly wages. It is an estimate for planning, not a payroll system of record.",
        },
      },
      {
        "@type": "Question",
        name: "Is this a California income calculator or a California income tax calculator?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "For paycheck withholding, yes: it shows the California state income tax and federal income tax taken out of each check separately. It is not a full annual return calculator, so it does not model itemized deductions, credits, or non-wage income. Use it to see what is withheld per pay period, and a return-focused tool for your final tax liability.",
        },
      },
      {
        "@type": "Question",
        name: "How do I use this as a California paycheck estimator?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Enter your gross pay, pick your pay frequency, set your filing status, and add any retirement or pre-tax benefit amounts. The California paycheck estimator returns gross pay, each tax and deduction line, and the net amount deposited. Change one input at a time to see how a raise, a new W-4, or a higher 401(k) percentage moves your take-home pay.",
        },
      },
      {
        "@type": "Question",
        name: "Does California have state income tax?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. California has a progressive state income tax with rates ranging from 1% to 13.3%. California employees also contribute to State Disability Insurance (SDI) through payroll withholding.",
        },
      },
      {
        "@type": "Question",
        name: "How much is my paycheck after taxes in California?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Your California take-home pay depends on your salary, pay frequency, federal tax withholding, California state income tax, SDI, Social Security, Medicare, benefits, and deductions.",
        },
      },
      {
        "@type": "Question",
        name: "Does California paycheck calculator include SDI?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. California paycheck calculations include estimated State Disability Insurance (SDI) contributions in addition to California state income tax and federal taxes.",
        },
      },
      {
        "@type": "Question",
        name: "How accurate is the California paycheck calculator?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The calculator provides an estimate based on the information entered. Actual payroll results may vary depending on employer systems, DE 4 elections, benefits, and tax circumstances.",
        },
      },
      {
        "@type": "Question",
        name: "What is the difference between California SDI and state income tax?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "California SDI (State Disability Insurance) is a payroll contribution that funds disability and paid family leave benefits. California state income tax is a separate tax based on income brackets. Both are deducted from California employee paychecks.",
        },
      },
    ],
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "California Paycheck Calculator 2026",
    url: canonical,
    about: "Payroll tax calculation and take-home pay estimation in California",
    description:
      "Calculate your California take-home pay after federal taxes, California state income tax, SDI, Social Security, Medicare, and payroll deductions.",
  };

  return (
    <>
      <SiteHeader />
      <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />

      {/* Hero */}
      <section className="hero">
        <div className="eyebrow">CALIFORNIA · PROGRESSIVE STATE INCOME TAX + SDI</div>
        <h1>California Paycheck Calculator 2026: Calculate Your Take-Home Pay After Taxes</h1>
        <div className="hero-intro">
          <p>
            Our <strong>California paycheck calculator</strong> helps you estimate your take-home pay after federal taxes, California state income tax, State Disability Insurance (SDI), Social Security, Medicare, and other payroll deductions.
          </p>
      </div>
        <PaycheckCalculator defaultState="CA" navigateOnStateChange />
        <div className="hero-more">
          <p>
            California has a progressive state income tax system and requires SDI contributions from most employees, which can significantly affect your net pay compared with states that have no income tax or lower payroll deductions.
          </p>
          <p>
            Enter your salary information to estimate your California paycheck based on your pay frequency, DE 4 allowances, deductions, and payroll factors.
          </p>
        </div>
        <div className="trust-row">
          <span>✓ 2026 IRS method</span>
          <span>✓ California EDD withholding method</span>
          <span>✓ No sign-up required</span>
        </div>
        <div className="calc-note">
          <p>
            This <strong>California paycheck calculator</strong> estimates your net pay by considering federal income tax, California state income tax, SDI contributions, Social Security tax, Medicare tax, pre-tax deductions, employee benefits, and other payroll adjustments. The calculator is designed to help California employees understand the difference between gross pay and actual take-home pay.
          </p>
        </div>
      </section>

      <StateSituationLinks code="CA" />

      {/* H2: What This California Paycheck Calculator Includes */}
      <section className="seo-section text-left">
        <p className="kicker">CALCULATOR FEATURES</p>
        <h2>What This California Paycheck Calculator Includes</h2>
        <p className="seo-section-intro">
          This California paycheck calculator estimates your net pay by considering the major payroll factors that affect your paycheck.
        </p>
        <ul className="checklist">
          <li>Federal income tax</li>
          <li>California state income tax</li>
          <li>State Disability Insurance (SDI)</li>
          <li>Social Security tax</li>
          <li>Medicare tax</li>
          <li>Pre-tax deductions</li>
          <li>Employee benefits</li>
          <li>Other payroll adjustments</li>
        </ul>
        <p className="calc-note" style={{ marginTop: 20 }}>
          The calculator is designed to help California employees understand the difference between gross pay and actual take-home pay, accounting for the state&apos;s progressive income tax brackets and SDI contributions.
        </p>
      </section>

      {/* H2: Does California Have State Income Tax? */}
      <section className="seo-section text-left">
        <p className="kicker">CALIFORNIA TAX POLICY</p>
        <h2>Does California Have State Income Tax?</h2>
        <p>
          <strong>Yes. California imposes a progressive state income tax on wages.</strong> Rates range from 1% to 13.3% depending on income level and filing status.
        </p>
        <p>
          In addition to state income tax, most California employees have the following payroll deductions:
        </p>
        <ul className="checklist">
          <li>Federal income tax</li>
          <li>California state income tax</li>
          <li>State Disability Insurance (SDI)</li>
          <li>Social Security tax</li>
          <li>Medicare tax</li>
          <li>Employer benefit deductions</li>
          <li>Retirement contributions</li>
        </ul>
        <p style={{ marginTop: 16, color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
          California&apos;s progressive income tax means higher earners pay a larger percentage of their income in state taxes. Combined with SDI contributions, California employees typically see more withheld from their paycheck compared with employees in no-income-tax states.
        </p>
      </section>

      <TakeHomeBreakdown state="CA" />

      {/* H2: How We Calculate Your California Paycheck */}
      <section className="seo-section text-left">
        <p className="kicker">CALCULATION METHOD</p>
        <h2>How We Calculate Your California Paycheck</h2>
        <p className="seo-section-intro">
          Our California paycheck calculator uses a payroll estimation method based on current federal and California state tax rules and common payroll practices.
        </p>
        <div className="info-grid">
          <article>
            <span className="article-num">Step 1</span>
            <h3>Annualize wages</h3>
            <p>Annualize your wages based on your selected pay frequency.</p>
          </article>
          <article>
            <span className="article-num">Step 2</span>
            <h3>Apply pre-tax deductions</h3>
            <p>Apply eligible pre-tax deductions that may reduce taxable income.</p>
          </article>
          <article>
            <span className="article-num">Step 3</span>
            <h3>Estimate federal tax</h3>
            <p>Estimate federal income tax using applicable IRS withholding methods.</p>
          </article>
          <article>
            <span className="article-num">Step 4</span>
            <h3>Calculate California tax & SDI</h3>
            <p>Estimate California state income tax using EDD Method B brackets and apply SDI contributions.</p>
          </article>
          <article>
            <span className="article-num">Step 5</span>
            <h3>Calculate FICA</h3>
            <p>Calculate Social Security and Medicare taxes.</p>
          </article>
          <article>
            <span className="article-num">Step 6</span>
            <h3>Convert to pay period</h3>
            <p>Convert the annual estimate into your selected paycheck frequency.</p>
          </article>
        </div>
      </section>

      {/* H2: 2026 California Paycheck Calculator Method */}
      <section className="seo-section text-left">
        <p className="kicker">2026 IRS + CALIFORNIA METHOD</p>
        <h2>2026 California Paycheck Calculator Method</h2>
        <p className="seo-section-intro">
          For 2026 estimates, this calculator uses the IRS automated percentage method for federal withholding and California EDD Method B for state income tax withholding.
        </p>
        <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
          California uses Form DE 4 for state withholding elections. The estimate assumes a current Form W-4 and DE 4 situation without additional adjustments unless entered by the user.
        </p>
        <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
          Claiming children? Each dependent adds a DE 4 allowance on top of the W-4 Step 3 credit. The{" "}
          <a className="text-link" href="/california-paycheck-calculator-with-dependents">California paycheck calculator with dependents</a>{" "}
          shows how much each child adds to every check.
        </p>
        <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
          Actual employer payroll calculations may differ depending on your W-4 information, DE 4 elections, benefits, and company payroll system.
        </p>
      </section>

      {/* H2: Why Your Actual California Paycheck May Be Different */}
      <section className="seo-section text-left">
        <p className="kicker">IMPORTANT CONSIDERATIONS</p>
        <h2>Why Your Actual California Paycheck May Be Different</h2>
        <p className="seo-section-intro">
          Your actual paycheck from an employer may differ from this estimate because payroll calculations depend on individual circumstances.
        </p>
        <ul className="checklist">
          <li>Multiple jobs</li>
          <li>DE 4 allowances and elections</li>
          <li>W-4 credits</li>
          <li>Additional income</li>
          <li>Bonuses</li>
          <li>Tips</li>
          <li>Qualified overtime</li>
          <li>Benefit eligibility</li>
          <li>Year-to-date SDI and Social Security wage caps</li>
          <li>Employer payroll rounding</li>
          <li>Retirement contributions</li>
        </ul>
      </section>

      {/* H2: Gross Pay vs Net Pay */}
      <section className="seo-section text-left">
        <p className="kicker">PAYCHECK BASICS</p>
        <h2>Understanding Your California Gross Pay and Take-Home Pay</h2>
        <p className="seo-section-intro">
          <strong>Gross pay</strong> is the total amount you earn before taxes and deductions.
        </p>
        <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
          <strong>Net pay</strong>, also called <strong>take-home pay</strong>, is the amount remaining after required taxes and payroll deductions are removed.
        </p>
        <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
          For California employees, the difference between gross pay and net pay is affected by federal taxes, California&apos;s progressive state income tax, SDI contributions, FICA taxes, and personal deductions.
        </p>
      </section>

      {/* California income conversion */}
      <StateIncomeModule name="California" short="CA" />

      {/* California Salary After Tax Examples */}
      <section className="seo-section">
        <p className="kicker">CALIFORNIA SALARY EXAMPLES</p>
        <h2>California Salary After Tax Examples</h2>
        <p>See estimated take-home pay at common salary levels for California employees.</p>
        <div className="tool-links">
          <a href="/salary/50000-after-tax-calculator">
            <b>$50,000 Salary After Tax in California</b>
            <span>Estimate take-home pay at $50K →</span>
          </a>
          <a href="/salary/75000-after-tax-calculator">
            <b>$75,000 Salary After Tax in California</b>
            <span>Calculate net pay at $75K →</span>
          </a>
          <a href="/salary/100000-after-tax-calculator">
            <b>$100,000 Salary After Tax in California</b>
            <span>See deductions at six figures →</span>
          </a>
          <a href="/salary">
            <b>California Salary After Tax Calculator</b>
            <span>Full salary comparison tool →</span>
          </a>
        </div>
      </section>

      {/* Related State Calculators */}
      <section className="seo-section">
        <p className="kicker">STATE PAYCHECK CALCULATORS</p>
        <h2>Related State Calculators</h2>
        <p>Compare your California paycheck with take-home pay in other states, or see <a className="text-link" href="/take-home-pay-by-state">take-home pay in all 50 states</a> on one page.</p>
        <div className="tool-links">
          <a href="/texas-paycheck-calculator">
            <b>Texas Paycheck Calculator</b>
            <span>No state income tax state comparison →</span>
          </a>
          <a href="/florida-paycheck-calculator">
            <b>Florida Paycheck Calculator</b>
            <span>Another no-state-income-tax state →</span>
          </a>
          <a href="/new-york-paycheck-calculator">
            <b>New York Paycheck Calculator</b>
            <span>State tax plus NYC resident option →</span>
          </a>
          <a href="/new-jersey-paycheck-calculator">
            <b>New Jersey Paycheck Calculator</b>
            <span>Graduated rates and benefit contributions →</span>
          </a>
          <a href="/illinois-paycheck-calculator">
            <b>Illinois Paycheck Calculator</b>
            <span>Flat tax with exemptions →</span>
          </a>
          <a href="/">
            <b>Paycheck Calculator</b>
            <span>National paycheck calculator →</span>
          </a>
        </div>
      </section>

      {/* California sales tax pages */}
      <section className="seo-section">
        <p className="kicker">CA SALES TAX</p>
        <h2>California Sales Tax by City and County</h2>
        <p>
          Your paycheck covers what you spend, and sales tax across California runs from the{" "}
          {pct(featuredCASalesTax[0].stateBase)} statewide base up to{" "}
          {pct(Math.max(...californiaSalesTax.map(l => l.rate)))} once district taxes are added. These four pages
          cover the Los Angeles and Orange County metros, where the city rate most often differs from the county
          figure:
        </p>
        <div className="tool-links">
          {featuredCASalesTax.map(l => (
            <a key={l.slug} href={`/sales-tax/${l.slug}`}>
              <b>{l.name} sales tax</b>
              <span>{pct(l.rate)} →</span>
            </a>
          ))}
          <a href={stateSalesTaxOverview.CA.href}>
            <b>See all California city rates</b>
            <span>All {stateSalesTaxOverview.CA.count} city and county pages in one table →</span>
          </a>
        </div>
      </section>

      {/* Related Calculator Tools */}
      <section className="seo-section">
        <p className="kicker">MORE CALCULATOR TOOLS</p>
        <h2>Related Calculator Tools</h2>
        <div className="tool-links">
          <a href="/hourly-paycheck-calculator">
            <b>Hourly Pay Calculator</b>
            <span>Estimate take-home pay with hourly rates →</span>
          </a>
          <a href="/biweekly-paycheck-calculator">
            <b>Biweekly Paycheck Calculator</b>
            <span>Estimate one of 26 yearly checks →</span>
          </a>
          <a href="/biweekly/california-paycheck-calculator">
            <b>California Biweekly Paycheck Calculator</b>
            <span>Take-home at nine salary levels →</span>
          </a>
          <a href="/how-much-tax-is-taken-from-my-paycheck">
            <b>Tax Calculator</b>
            <span>Understand every paycheck deduction →</span>
          </a>
          <a href="/salary">
            <b>California Salary After Tax</b>
            <span>Full California salary comparison →</span>
          </a>
        </div>
      </section>

      {/* FAQ */}
      {/* H2: salary / pay / payroll / income calculator synonyms */}
      <section className="seo-section text-left">
        <p className="kicker">CALIFORNIA SALARY &amp; PAY CALCULATOR</p>
        <h2>California Salary Calculator, Pay Calculator, and Payroll Estimator</h2>
        <p>
          People look for this tool under several names — a California salary calculator, a California pay calculator, a California payroll calculator, a California income calculator, or simply a California paycheck estimator. All of them describe the same job: turning a gross wage into the amount that actually reaches your bank account. Word order makes no difference: a salary calculator California, a payroll calculator California, a pay stub calculator California, a payroll check calculator California, a take home salary calculator California, a California salary tax calculator or a salary calculator CA all point at this same page and the same 2026 figures. So do the abbreviated forms with the state first — a CA salary calculator, a CA paycheck tax calculator, a CA payroll tax calculator — and the question people type most often, how much taxes deducted from paycheck CA.
        </p>
        <p>
          One engine covers every case. Enter an annual figure and it behaves as a <strong>California salary calculator</strong>, dividing the year into weekly, biweekly, semimonthly, or monthly paychecks. Enter an hourly rate and your usual hours and it behaves as a <strong>California wage calculator</strong> instead. Either way the output is identical: gross pay, every tax line, every deduction, and net pay.
        </p>
        <p>
          Used as a <strong>California tax calculator</strong>, it separates the California state income tax line from federal tax and FICA, so you can see exactly how much California withholding costs you each pay period. Keep in mind that paycheck withholding follows the 2026 payroll method your employer applies, which can land slightly above or below the tax you finally owe on an annual return.
        </p>
      </section>

      <section className="faq">
        <p className="kicker">COMMON QUESTIONS</p>
        <h2>Frequently Asked Questions</h2>
        <details>
          <summary>Is this the same as a California salary calculator?<span>+</span></summary>
          <p>
            Yes. Enter your annual salary and the calculator works as a California salary calculator, splitting the year into weekly, biweekly, semimonthly, or monthly paychecks and showing take-home pay for each one. A California paycheck calculator and a California salary calculator are the same tool viewed from either end — one starts from the yearly number, the other from the per-check number.
          </p>
        </details>
        <details>
          <summary>Can I use this as a California payroll calculator or pay calculator?<span>+</span></summary>
          <p>
            Yes. The calculator applies the same 2026 payroll rules an employer uses — federal withholding, Social Security, Medicare, state withholding, and pre-tax deductions — so it works as a California payroll calculator for checking a pay stub and as a California pay calculator for hourly wages. It is an estimate for planning, not a payroll system of record.
          </p>
        </details>
        <details>
          <summary>Is this a California income calculator or a California income tax calculator?<span>+</span></summary>
          <p>
            For paycheck withholding, yes: it shows the California state income tax and federal income tax taken out of each check separately. It is not a full annual return calculator, so it does not model itemized deductions, credits, or non-wage income. Use it to see what is withheld per pay period, and a return-focused tool for your final tax liability.
          </p>
        </details>
        <details>
          <summary>How do I use this as a California paycheck estimator?<span>+</span></summary>
          <p>
            Enter your gross pay, pick your pay frequency, set your filing status, and add any retirement or pre-tax benefit amounts. The California paycheck estimator returns gross pay, each tax and deduction line, and the net amount deposited. Change one input at a time to see how a raise, a new W-4, or a higher 401(k) percentage moves your take-home pay.
          </p>
        </details>
        <details>
          <summary>Does California have state income tax?<span>+</span></summary>
          <p>
            Yes. California has a progressive state income tax with rates ranging from 1% to 13.3%. California employees also contribute to State Disability Insurance (SDI) through payroll withholding.
          </p>
        </details>
        <details>
          <summary>How much is my paycheck after taxes in California?<span>+</span></summary>
          <p>
            Your California take-home pay depends on your salary, pay frequency, federal tax withholding, California state income tax, SDI, Social Security, Medicare, benefits, and deductions.
          </p>
        </details>
        <details>
          <summary>Does California paycheck calculator include SDI?<span>+</span></summary>
          <p>
            Yes. California paycheck calculations include estimated State Disability Insurance (SDI) contributions in addition to California state income tax and federal taxes.
          </p>
        </details>
        <details>
          <summary>What is the difference between California SDI and state income tax?<span>+</span></summary>
          <p>
            California SDI (State Disability Insurance) is a payroll contribution that funds disability and paid family leave benefits. California state income tax is a separate tax based on income brackets. Both are deducted from California employee paychecks.
          </p>
        </details>
        <details>
          <summary>How accurate is the California paycheck calculator?<span>+</span></summary>
          <p>
            The calculator provides an estimate based on the information entered. Actual payroll results may vary depending on employer systems, DE 4 elections, benefits, and tax circumstances.
          </p>
        </details>
      </section>

      {/* EEAT: Tax Information Sources */}
      <section className="seo-section">
        <p className="kicker">CALCULATION SOURCES</p>
        <h2>Tax Information Sources</h2>
        <p>
          Our California paycheck calculations are based on publicly available payroll and tax information from authoritative sources.
        </p>
        <p>Reference sources include:</p>
        <ul className="checklist">
          <li>Internal Revenue Service (IRS)</li>
          <li>Social Security Administration (SSA)</li>
          <li>California Employment Development Department (EDD)</li>
          <li>California Franchise Tax Board (FTB)</li>
        </ul>
        <div className="reviewer">
          <p><small>Reviewed by: Paycheck Calculator Editorial Team</small></p>
          <p><small>Last Updated: August 2026</small></p>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="seo-section">
        <p className="kicker">IMPORTANT INFORMATION</p>
        <h2>Disclaimer</h2>
        <p>This California paycheck calculator provides estimates for informational purposes only.</p>
        <p>Actual paycheck amounts may vary based on employer payroll systems, benefits, deductions, tax changes, and individual financial situations.</p>
        <p>For specific tax advice, consult a qualified tax professional.</p>
      </section>

      </main>
      <SiteFooter />
    </>
  );
}
