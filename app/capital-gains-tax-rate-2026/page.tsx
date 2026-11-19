import type { Metadata } from "next";
import CapitalGainsTaxCalculator from "../components/CapitalGainsTaxCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import WorksheetCluster from "../components/WorksheetCluster";
import states from "../data/states.json";
import { capitalGains, money, money2, statusByKey } from "../lib/qualifiedDividends";
import { REV_PROC, TRUST_CAPITAL_GAINS, YEAR, capitalGainsTax } from "../lib/taxYear2026";

const PATH = "/capital-gains-tax-rate-2026";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `Capital Gains Tax Rate ${YEAR}: Brackets, Calculator & States`;
const single = statusByKey.single;
const married = statusByKey.married;
const DESCRIPTION = `Capital gains tax rate ${YEAR}: long-term gains are taxed at 0% up to ${money(single.zeroRateMax)} of taxable income (single), 15% up to ${money(single.fifteenRateMax)}, then 20%. Brackets + calculator.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "article" },
};

const COLUMNS = [
  { label: "Single", s: single },
  { label: "Married filing jointly", s: married },
  { label: "Married filing separately", s: statusByKey.separate },
  { label: "Head of household", s: statusByKey.head },
];

const pct = (r: number) => `${Math.round(r * 100)}%`;

// Example: single filer, $40,000 of other taxable income, $20,000 long-term gain.
const EX_ORD = 40000;
const EX_LT = 20000;
const ex = capitalGainsTax(EX_ORD, 0, EX_LT, single);
// Same gain held under a year.
const exShort = capitalGainsTax(EX_ORD, EX_LT, 0, single);

const noTaxStates = states.filter(s => !s.hasStateTax).map(s => s.name);
const topStates = [...states].filter(s => s.hasStateTax).sort((a, b) => b.taxRate - a.taxRate).slice(0, 8);

const faqs = [
  {
    q: `What is the capital gains tax rate for ${YEAR}?`,
    a: `Long-term gains (assets held more than a year) are taxed at 0%, 15% or 20% depending on taxable income. For single filers the 0% rate covers taxable income up to ${money(single.zeroRateMax)} and 15% runs to ${money(single.fifteenRateMax)}; for joint filers the limits are ${money(married.zeroRateMax)} and ${money(married.fifteenRateMax)}. Short-term gains are taxed at ordinary rates from 10% to 37%.`,
  },
  {
    q: "Is the 0% bracket based on my gain or my total income?",
    a: `On total taxable income, including the gain. Ordinary income fills the brackets first and the long-term gain sits on top. Only the part of the gain that lands below ${money(single.zeroRateMax)} (single) is taxed at 0%.`,
  },
  {
    q: "How long do I have to hold an asset for the lower rate?",
    a: "More than one year. An asset sold one year or less after you bought it produces a short-term gain, taxed like wages. The holding period starts the day after you acquire the asset.",
  },
  {
    q: "Do capital gains push my other income into a higher bracket?",
    a: "No. Long-term gains are stacked on top of ordinary income, so your wages are taxed the same with or without the gain. A large gain can, however, raise adjusted gross income and affect credits, Medicare premiums and the 3.8% net investment income tax.",
  },
  {
    q: "What is the 3.8% net investment income tax?",
    a: `A surtax on investment income for people with modified AGI above ${money(single.niitThreshold)} (single or head of household), ${money(married.niitThreshold)} (married filing jointly) or ${money(statusByKey.separate.niitThreshold)} (married filing separately). These thresholds are fixed in law and do not rise with inflation, so it can push the top federal rate on gains to 23.8%.`,
  },
  {
    q: "Which states have no capital gains tax?",
    a: `States with no tax on wage income generally do not tax capital gains either: ${noTaxStates.filter(n => n !== "Washington").join(", ")}. Washington is the exception: it has no wage income tax but does tax large long-term capital gains.`,
  },
];

export default function CapitalGainsTaxRatePage() {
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
    name: `${YEAR} Capital Gains Tax Calculator`,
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
      { "@type": "ListItem", position: 3, name: `Capital Gains Tax Rate ${YEAR}`, item: CANONICAL },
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
        <div className="eyebrow">{YEAR} FEDERAL TAX RATES</div>
        <h1>Capital Gains Tax Rate {YEAR}</h1>
        <div className="hero-intro">
          <p>
            What is the capital gains tax rate {YEAR} investors pay? Long-term gains are taxed at 0%, 15% or 20%,
            depending on your taxable income. A single
            filer pays 0% on gains that fit under {money(single.zeroRateMax)} of taxable income and 15% up to{" "}
            {money(single.fifteenRateMax)}. Short-term gains are taxed as ordinary income. Enter your figures to see
            how your gain splits across the brackets.
          </p>
        </div>
        <CapitalGainsTaxCalculator />
        <div className="hero-more">
          <p>
            Every capital gains tax rate {YEAR} threshold here comes from {REV_PROC.label} §3.03. The calculator stacks the gain on top of your other taxable
            income, exactly as the Form 1040 capital gain worksheet does.
          </p>
        </div>
        <div className="trust-row">
          <span>{REV_PROC.label}</span>
          <span>All filing statuses</span>
          <span>Free calculator</span>
        </div>
      </section>

      <article className="long-seo" id="long-term-brackets">
        <p className="kicker">LONG-TERM GAINS</p>
        <h2>Capital Gains Tax Rate {YEAR} Brackets for Long-Term Gains</h2>
        <section>
          <p>
            The ranges are total taxable income, after the standard or itemized deduction, not the size of the gain.
            Your gain is taxed at the rate for the range it falls in once your other income is counted first.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Filing status</th>
                  <th>0% rate</th>
                  <th>15% rate</th>
                  <th>20% rate</th>
                </tr>
              </thead>
              <tbody>
                {COLUMNS.map(({ label, s }) => (
                  <tr key={s.key}>
                    <td><strong>{label}</strong></td>
                    <td>Up to {money(s.zeroRateMax)}</td>
                    <td>{money(s.zeroRateMax)} – {money(s.fifteenRateMax)}</td>
                    <td>Over {money(s.fifteenRateMax)}</td>
                  </tr>
                ))}
                <tr>
                  <td><strong>Estates and trusts</strong></td>
                  <td>Up to {money(TRUST_CAPITAL_GAINS.zeroRateMax)}</td>
                  <td>{money(TRUST_CAPITAL_GAINS.zeroRateMax)} – {money(TRUST_CAPITAL_GAINS.fifteenRateMax)}</td>
                  <td>Over {money(TRUST_CAPITAL_GAINS.fifteenRateMax)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Qualified dividends use the same three rates and the same thresholds. Married couples filing jointly get
            exactly twice the single 0% limit, but the 15% limit is not doubled: {money(married.fifteenRateMax)} versus{" "}
            {money(single.fifteenRateMax)}.
          </p>
        </section>
      </article>

      <article className="long-seo" id="short-term-rates">
        <p className="kicker">SHORT-TERM GAINS</p>
        <h2>Short-Term Capital Gains Tax Rate {YEAR}</h2>
        <section>
          <p>
            A gain on an asset held one year or less is short-term and is taxed at your ordinary income tax rate, the
            same as wages. For {YEAR} that means seven brackets from 10% to 37%.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Rate</th><th>Single</th><th>Married filing jointly</th></tr></thead>
              <tbody>
                {single.brackets.map(([lower, rate], i) => {
                  const next = single.brackets[i + 1];
                  const mLower = married.brackets[i][0];
                  const mNext = married.brackets[i + 1];
                  return (
                    <tr key={rate}>
                      <td><strong>{pct(rate)}</strong></td>
                      <td>{next ? `${money(lower)} – ${money(next[0])}` : `Over ${money(lower)}`}</td>
                      <td>{mNext ? `${money(mLower)} – ${money(mNext[0])}` : `Over ${money(mLower)}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>
            All four filing statuses are in the{" "}
            <a className="text-link" href="/tax-computation-worksheet#tax-brackets">{YEAR} federal tax bracket table</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WORKED EXAMPLE</p>
        <h2>How a {money(EX_LT)} Gain Is Taxed in {YEAR}</h2>
        <section>
          <figure className="bracket-figure">
            <img
              src="/images/tax-worksheets/capital-gains-tax-rate-2026.svg"
              alt={`Capital gains tax rate ${YEAR} example: ${money(ex.atZero)} of a ${money(EX_LT)} gain taxed at 0% and ${money(ex.atFifteen)} at 15% for a single filer with ${money(EX_ORD)} of wages`}
              width={880}
              height={380}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Wages fill the brackets first, so only the part of the gain below the 0% limit escapes tax.</figcaption>
          </figure>
          <p>
            A single filer has {money(EX_ORD)} of taxable income from wages and sells stock held for three years at a{" "}
            {money(EX_LT)} profit. Total taxable income is {money(ex.totalTaxable)}.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Step</th><th>Amount</th></tr></thead>
              <tbody>
                <tr><td>Room left under the {money(single.zeroRateMax)} 0% limit</td><td>{money2(ex.atZero)}</td></tr>
                <tr><td>Gain taxed at 0%</td><td>{money2(ex.atZero)}</td></tr>
                <tr><td>Gain taxed at 15%</td><td>{money2(ex.atFifteen)}</td></tr>
                <tr className="rate-total"><td>Tax on the gain</td><td>{money2(ex.gainTax)}</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            That is {ex.effectiveOnGains.toFixed(1)}% of the gain. Had the stock been sold after eleven months, the
            same {money(EX_LT)} would be a short-term gain taxed at ordinary rates: {money2(exShort.gainTax)}, or{" "}
            {money2(exShort.gainTax - ex.gainTax)} more.
          </p>
          <p>
            Starting from a salary rather than taxable income? The{" "}
            <a className="text-link" href="/how-much-tax-on-capital-gains">how much tax on capital gains</a> calculator
            applies the standard deduction for you and gives the dollar cost of one sale, surtax included.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">SPECIAL RATES</p>
        <h2>Other Capital Gains Rates: 25%, 28% and the 3.8% Surtax</h2>
        <section>
          <ul className="checklist">
            <li><strong>28%</strong> maximum on collectibles (art, coins, precious metals) and the taxable part of qualified small business stock gains</li>
            <li><strong>25%</strong> maximum on unrecaptured Section 1250 gain, the depreciation taken on real estate you sell</li>
            <li><strong>3.8%</strong> net investment income tax above {money(single.niitThreshold)} of modified AGI (single), {money(married.niitThreshold)} (joint) or {money(statusByKey.separate.niitThreshold)} (separate)</li>
          </ul>
          <p>
            Gains in these categories are worked through the Schedule D Tax Worksheet rather than the{" "}
            <a className="text-link" href="/qualified-dividends-and-capital-gain-tax-worksheet">Qualified Dividends and
            Capital Gain Tax Worksheet</a>. The 3.8% surtax is added on Form 8960, so the top federal rate on a
            long-term gain is 23.8%.
          </p>
        </section>
      </article>

      <article className="long-seo" id="state-capital-gains">
        <p className="kicker">STATE TAXES</p>
        <h2>State Capital Gains Taxes in {YEAR}</h2>
        <section>
          <p>
            Most states tax capital gains as ordinary income at their regular rates, with no separate long-term rate.
            {" "}{noTaxStates.length} states have no tax on wage income: {noTaxStates.join(", ")}. All but Washington also
            leave capital gains untaxed; Washington levies its own tax on large long-term gains (see the{" "}
            <a className="text-link" href="https://dor.wa.gov/taxes-rates/other-taxes/capital-gains-tax" target="_blank" rel="noopener noreferrer">
              Washington Department of Revenue
            </a>
            ).
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>State</th><th>Top income tax rate</th><th>Top combined rate on a long-term gain</th></tr></thead>
              <tbody>
                {topStates.map(s => (
                  <tr key={s.abbr}>
                    <td><a className="text-link" href={`/${s.slug}`}>{s.name}</a></td>
                    <td>{s.taxRate}%</td>
                    <td>{(20 + 3.8 + s.taxRate).toFixed(2).replace(/\.?0+$/, "")}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            Combined rate = 20% federal + 3.8% net investment income tax + the state&apos;s top rate, before any state
            exclusion. A few states exclude part of long-term gains; check your state&apos;s rules before relying on the
            combined figure.
          </p>
        </section>
      </article>

      <div className="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Capital Gains Tax Rate {YEAR} FAQ</h2>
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
            The 0% and 15% limits and the ordinary brackets are from{" "}
            <a className="text-link" href={REV_PROC.url} target="_blank" rel="noopener noreferrer">{REV_PROC.label}</a>{" "}
            §3.01 and §3.03. The 25% and 28% maximum rates and the net investment income tax thresholds are set in
            Internal Revenue Code §1(h) and §1411 and are not adjusted for inflation. State rates are the top rates in
            our <a className="text-link" href="/state-paycheck-calculators">state paycheck calculators</a>.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> a planning reference, not tax advice. Rates are for tax year {YEAR}, the
            return you file in {YEAR + 1}.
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
