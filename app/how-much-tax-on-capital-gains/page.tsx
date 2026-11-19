import type { Metadata } from "next";
import CapitalGainSaleTaxCalculator from "../components/CapitalGainSaleTaxCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { capitalGains, money, money2, statusByKey, taxOnCapitalGain } from "../lib/qualifiedDividends";

const YEAR = String(capitalGains.year);
const PATH = "/how-much-tax-on-capital-gains";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `How Much Tax on Capital Gains? ${YEAR} Calculator and Rates`;
const DESCRIPTION = `Find out how much tax you'll owe on a capital gain in ${YEAR}. Enter the gain, your other income and how long you held it to see the federal tax at 0%, 15%, 20% or your ordinary rate.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "article" },
};

const single = statusByKey.single;
const married = statusByKey.married;
const separate = statusByKey.separate;

// Worked examples, all computed by the same engine as the calculator.
const exA = { label: "Single, $60,000 salary, sells shares for a $20,000 long-term gain", status: single, income: 60000, gain: 20000 };
const exB = { label: "Retired couple, $40,000 of pension income, $50,000 long-term gain", status: married, income: 40000, gain: 50000 };
const exC = { label: "Single, $250,000 salary, $100,000 long-term gain", status: single, income: 250000, gain: 100000 };
const examples = [exA, exB, exC].map(e => {
  const lt = taxOnCapitalGain(e.income, e.gain, true, e.status);
  const st = taxOnCapitalGain(e.income, e.gain, false, e.status);
  return { ...e, lt, st, ltTotal: lt.taxOnGain + lt.niit, stTotal: st.taxOnGain + st.niit };
});
const [a, b, c] = examples;
const pctOf = (tax: number, gain: number) => `${((tax / gain) * 100).toFixed(1)}%`;

const faqs = [
  {
    q: "How much tax do you pay on capital gains?",
    a: `It depends on how long you owned the asset and on your taxable income. A gain on something held more than one year is taxed at 0%, 15% or 20% for ${YEAR}. A gain on something held one year or less is taxed as ordinary income, at 10% to 37%. Above certain income levels a 3.8% surtax on investment income is added as well.`,
  },
  {
    q: `What is the ${YEAR} capital gains tax rate for a single filer?`,
    a: `0% while taxable income, including the gain, is at or below ${money2(single.zeroRateMax)}; 15% up to ${money2(single.fifteenRateMax)}; and 20% above that. Taxable income is income after the ${money2(single.standardDeduction)} standard deduction.`,
  },
  {
    q: `What are the ${YEAR} capital gains brackets for married filing jointly?`,
    a: `0% up to ${money2(married.zeroRateMax)} of taxable income, 15% up to ${money2(married.fifteenRateMax)}, and 20% above that. Married couples filing separately get much lower bands: ${money2(separate.zeroRateMax)} and ${money2(separate.fifteenRateMax)}.`,
  },
  {
    q: "Does a capital gain push my salary into a higher tax bracket?",
    a: "No. A long-term gain sits on top of your other income and is taxed at its own rates. Your wages are taxed exactly as they would be without the sale. The gain can only change which capital gains rate applies to the gain itself, and whether the 3.8% surtax kicks in.",
  },
  {
    q: "Is a short-term capital gain taxed like a paycheck?",
    a: "For income tax, yes: it is added to your ordinary income and taxed at your marginal bracket. It is not subject to Social Security or Medicare payroll tax, because it is not earned income.",
  },
  {
    q: "How long must I own an investment before the lower rates apply?",
    a: "More than one year. Start counting on the day after the purchase; the sale date counts too. Shares bought on March 10 need to be sold on March 11 of the following year or later.",
  },
  {
    q: "How can I pay 0% tax on capital gains?",
    a: `Keep taxable income, including the gain, inside the 0% band: ${money2(single.zeroRateMax)} for single filers and ${money2(married.zeroRateMax)} for married filing jointly in ${YEAR}. Retirees, students and people in a low-income year often qualify. Spreading a large sale across two tax years can keep more of it at 0%.`,
  },
  {
    q: "Do I pay capital gains tax when I sell my house?",
    a: "Often not. If you owned and lived in the home as your main residence for at least two of the five years before the sale, you can exclude up to $250,000 of gain, or $500,000 if married filing jointly. Only the gain above the exclusion is taxed, at long-term rates if you owned it more than a year.",
  },
  {
    q: "What if I sold at a loss?",
    a: "Capital losses offset capital gains first. If losses are larger, up to $3,000 of the excess ($1,500 if married filing separately) reduces your ordinary income for the year, and the rest carries forward to future years with no time limit.",
  },
  {
    q: "Are there capital gains rates higher than 20%?",
    a: "Two kinds of gain have higher caps. Gains on collectibles such as coins, art and precious metals are taxed at up to 28%. Gain on real estate that comes from depreciation you claimed, called unrecaptured section 1250 gain, is taxed at up to 25%. Both are figured on the Schedule D Tax Worksheet.",
  },
];

export default function CapitalGainsTaxPage() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `How Much Tax on Capital Gains? ${YEAR} Rates and Calculator`,
    description: DESCRIPTION,
    url: CANONICAL,
    mainEntityOfPage: { "@type": "WebPage", "@id": CANONICAL },
    author: { "@type": "Organization", name: "Paycheck Calculator Editorial Team" },
    publisher: { "@type": "Organization", name: "Paycheck Atlas" },
    dateModified: "2026-11-19",
  };
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Capital Gains Tax Calculator",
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
      { "@type": "ListItem", position: 3, name: "How Much Tax on Capital Gains", item: CANONICAL },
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
        <div className="eyebrow">{YEAR} CAPITAL GAINS TAX</div>
        <h1>How Much Tax Will You Pay on Capital Gains in <em>{YEAR}</em>?</h1>
        <div className="hero-intro">
          <p>
            Owned it more than a year? Your gain falls in the 0%, 15% or 20% band, set by your total taxable income. Sold
            within a year? It is taxed like salary, at 10% to 37%. Enter your numbers to see the dollar amount, not
            just the rate.
          </p>
        </div>
        <CapitalGainSaleTaxCalculator />
        <div className="hero-more">
          <p>
            The calculator figures your federal tax twice, once with the gain and once without, and reports the
            difference. That is the real cost of the sale, including any part of the gain that lands in a higher band.
            Rates and thresholds are from {capitalGains.source.label}.
          </p>
        </div>
        <div className="trust-row">
          <span>{capitalGains.source.label}</span>
          <span>Short- and long-term</span>
          <span>Free to Use</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">THE SHORT ANSWER</p>
        <h2>{YEAR} Long-Term Capital Gains Tax Rates</h2>
        <section>
          <p>
            For an asset held more than one year, the rate is set by your <strong>taxable income including the
            gain</strong>, not by the size of the gain alone. These are the {YEAR} bands:
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Filing status</th><th>Gain taxed at 0%</th><th>Gain taxed at 15%</th><th>Gain taxed at 20%</th></tr>
              </thead>
              <tbody>
                {capitalGains.filingStatuses.map(s => (
                  <tr key={s.key}>
                    <td>{s.label}</td>
                    <td>$0 – {money(s.zeroRateMax)}</td>
                    <td>{money(s.zeroRateMax + 1)} – {money(s.fifteenRateMax)}</td>
                    <td>Over {money(s.fifteenRateMax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The <a className="text-link" href="/capital-gains-tax-rate-2026">{YEAR} capital gains tax rate</a> page has
            the full bracket tables, trust rates and state rates. Short-term gains, on anything held one year or less, have
            no special rates. They are added to your wages and
            taxed on the ordinary schedule, from 10% to 37%.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW IT&apos;S FIGURED</p>
        <h2>Why the Rate on Your Gain Isn&apos;t Just One Number</h2>
        <section>
          <p>
            A long-term gain is stacked <em>on top of</em> your other income. Your wages fill the brackets first, then the
            gain fills whatever room is left. So one sale can be split across bands: part at 0%, the rest at 15%.
          </p>
          <ol>
            <li><strong>Work out your other taxable income.</strong> Wages, pension and interest, minus the standard deduction ({money2(single.standardDeduction)} single, {money2(married.standardDeduction)} married filing jointly).</li>
            <li><strong>See how much 0% room is left.</strong> Subtract that from the 0% ceiling. That much of the gain is tax-free.</li>
            <li><strong>Tax the next slice at 15%</strong>, up to the 15% ceiling.</li>
            <li><strong>Tax anything above that at 20%.</strong></li>
            <li><strong>Add 3.8%</strong> on the part of the gain that pushes modified AGI past {money(single.niitThreshold)} single or {money(married.niitThreshold)} married filing jointly.</li>
          </ol>
          <p>
            On a tax return this is done on the{" "}
            <a className="text-link" href="/qualified-dividends-and-capital-gain-tax-worksheet">Qualified Dividends and
            Capital Gain Tax Worksheet</a>. That page walks through all 25 lines if you are filling in the form itself.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WORKED EXAMPLES</p>
        <h2>How Much Tax on a Capital Gain: Three Examples</h2>
        <section>
          <p>All three use the {YEAR} rates and the standard deduction. Each one is also shown as a short-term sale.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Situation</th><th>Long-term tax</th><th>Rate on the gain</th><th>If short-term</th></tr>
              </thead>
              <tbody>
                {examples.map(e => (
                  <tr key={e.label}>
                    <td>{e.label}</td>
                    <td>{money(e.ltTotal)}</td>
                    <td>{pctOf(e.ltTotal, e.gain)}</td>
                    <td>{money(e.stTotal)} ({pctOf(e.stTotal, e.gain)})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <strong>The $60,000 earner</strong> has {money(a.income - single.standardDeduction)} of taxable salary,
            which leaves {money(a.lt.atZero)} of room in the 0% band. That much of the gain is tax-free, and the
            remaining {money(a.lt.atFifteen)} is taxed at 15%, for {money(a.ltTotal)} in all.
          </p>
          <p>
            <strong>The retired couple</strong> has only {money(b.income - married.standardDeduction)} of taxable
            pension income, so with the gain added they are still under the {money(married.zeroRateMax)} 0% ceiling for
            married filing jointly. All {money(b.lt.atZero)} of the gain is taxed at 0% and the bill is{" "}
            {money(b.ltTotal)}. Selling the same asset short-term would cost {money(b.stTotal)}.
          </p>
          <p>
            <strong>The $250,000 earner</strong> pays 15% on the whole gain, plus the 3.8% surtax on all of it because
            their income is already over the {money(single.niitThreshold)} threshold: {money(c.ltTotal)}, or{" "}
            {pctOf(c.ltTotal, c.gain)}. Short-term, the same gain would cost {money(c.stTotal)}.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">OTHER RULES THAT CHANGE THE ANSWER</p>
        <h2>Home Sales, Losses, Collectibles and State Tax</h2>
        <section>
          <ul className="checklist">
            <li><strong>Your main home:</strong> up to $250,000 of gain ($500,000 married filing jointly) is excluded if you owned and lived in it for two of the last five years.</li>
            <li><strong>Losses:</strong> they offset gains first. Up to $3,000 of net loss ($1,500 married filing separately) comes off ordinary income each year, and the rest carries forward.</li>
            <li><strong>Collectibles:</strong> art, coins, stamps and precious metals, including most gold ETFs, are taxed at up to 28%.</li>
            <li><strong>Depreciated rental property:</strong> the part of the gain from depreciation you took is taxed at up to 25%.</li>
            <li><strong>Inherited assets:</strong> the cost basis usually steps up to the value on the date of death, and the gain always counts as long-term.</li>
            <li><strong>State tax:</strong> on top of the federal bill, most states treat a gain like any other income. States with no wage income tax, such as Texas and Florida, generally do not tax them; Washington has its own tax on large long-term gains. See the <a className="text-link" href="/state-paycheck-calculators">state calculators</a> for your state&apos;s rates.</li>
          </ul>
        </section>
      </article>

      <div className="faq" id="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Capital Gains Tax FAQ</h2>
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
            The {YEAR} capital gains bands, ordinary rate schedules and standard deductions are from{" "}
            <a className="text-link" href={capitalGains.source.url} target="_blank" rel="noopener noreferrer">
              {capitalGains.source.label}
            </a>{" "}
            ({capitalGains.source.sections}). The long-term computation follows the Qualified Dividends and Capital Gain
            Tax Worksheet in the{" "}
            <a className="text-link" href={capitalGains.worksheetSource.url} target="_blank" rel="noopener noreferrer">
              Form 1040 instructions
            </a>
            . The 3.8% net investment income tax thresholds are set by statute and are not adjusted for inflation.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> an estimate, not tax advice. It assumes the standard deduction, treats your other
            income as modified AGI for the surtax, and does not handle 28% or 25% rate gain, the alternative minimum tax,
            credits or state tax.
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Rates current for tax year {YEAR}</small></p>
        </div>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED TOOLS</p>
        <h3>More tax tools and guides</h3>
        <section>
          <div className="tool-links">
            <a href="/qualified-dividends-and-capital-gain-tax-worksheet"><b>Qualified Dividends and Capital Gain Tax Worksheet</b><span>All 25 lines, line by line →</span></a>
            <a href="/tax-computation-worksheet"><b>{YEAR} Tax Computation Worksheet</b><span>Tax on $100,000 or more →</span></a>
            <a href="/estimated-tax-worksheet"><b>{YEAR} Estimated Tax Worksheet</b><span>Quarterly payments after a big sale →</span></a>
            <a href="/self-employment-tax-calculator"><b>Self-Employment Tax Calculator</b><span>1099 income and SE tax →</span></a>
            <a href="/how-much-tax-is-taken-from-my-paycheck"><b>Paycheck Tax Explainer</b><span>What comes out of your wages →</span></a>
            <a href="/"><b>Paycheck Calculator</b><span>Take-home pay after tax →</span></a>
          </div>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
