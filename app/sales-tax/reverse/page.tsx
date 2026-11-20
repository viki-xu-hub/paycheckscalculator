import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";
import SalesTaxCalculator from "../../components/SalesTaxCalculator";
import {
  REVERSE_SALES_TAX_PATH,
  SALES_TAX_ORIGIN,
  pct,
  preTaxFrom,
  salesTaxBySlug,
  salesTaxLocations,
  stateSalesTax,
} from "../../lib/salesTax";

const YEAR = "2026";
const URL = `${SALES_TAX_ORIGIN}${REVERSE_SALES_TAX_PATH}`;
const TITLE = `Reverse Sales Tax Calculator ${YEAR} — Price Before Tax`;
const DESCRIPTION =
  "Reverse sales tax calculator: enter a tax-included total and the rate to get the original price and the tax paid. Formula, examples and 2026 city rates.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: REVERSE_SALES_TAX_PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website" },
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const round2 = (n: number) => Math.round(n * 100) / 100;

/** One worked example: a tax-included total, the rate, and every figure derived from it. */
function example(total: number, rate: number) {
  const price = preTaxFrom(total, rate);
  return { total, rate, price, tax: round2(total - price), divisor: 1 + rate / 100 };
}

export default function ReverseSalesTaxPage() {
  const austin = salesTaxBySlug["austin-tx"];
  const orange = salesTaxBySlug["orange-county-ca"];
  const la = salesTaxBySlug["los-angeles-ca"];

  // Worked examples use rates we publish, so the numbers on this page match the city pages.
  const exAustin = example(108.25, austin.rate);
  const exOrange = example(53.88, orange.rate);
  const exLa = example(1250, la.rate);
  // The common mistake: taking the rate off the total instead of dividing by (1 + rate).
  const wrongAustin = round2(exAustin.total * (1 - austin.rate / 100));

  const sorted = [...salesTaxLocations].sort((a, b) => b.rate - a.rate);
  const pickerOptions = sorted.map(l => ({ name: `${l.name}, ${l.stateAbbr}`, rate: l.rate }));
  const RECEIPT = 100;
  // One citation per agency whose rates appear on this page.
  const sources = [...new Map(salesTaxLocations.map(l => [l.src.agencyUrl, l.src])).values()];

  const stateRates = stateSalesTax.states.filter(s => s.rate > 0);
  const commonStates = ["CA", "TX", "FL", "NY", "IL", "PA", "OH", "WA"]
    .map(abbr => stateRates.find(s => s.abbr === abbr))
    .filter((s): s is (typeof stateRates)[number] => Boolean(s));

  const faqs = [
    {
      q: "How do I calculate reverse sales tax?",
      a: `Divide the tax-included total by 1 plus the tax rate written as a decimal. At the ${pct(austin.rate)} Austin rate, ${money.format(exAustin.total)} ÷ ${exAustin.divisor.toFixed(4)} = ${money.format(exAustin.price)} before tax, so ${money.format(exAustin.tax)} of the total was sales tax.`,
    },
    {
      q: "What is the reverse sales tax formula?",
      a: "Price before tax = Total ÷ (1 + rate). Sales tax = Total − Price before tax, which is the same as Total × rate ÷ (1 + rate). Write the rate as a decimal, so 8.25% becomes 0.0825.",
    },
    {
      q: "Why can't I just subtract the tax rate from the total?",
      a: `Because sales tax is a percentage of the price before tax, not of the total. Taking ${pct(austin.rate)} off ${money.format(exAustin.total)} gives ${money.format(wrongAustin)}, which is ${money.format(round2(exAustin.price - wrongAustin))} too low. The gap grows with the rate and the size of the purchase.`,
    },
    {
      q: "How do I find the sales tax rate from a receipt?",
      a: "Divide the tax charged by the price before tax, then multiply by 100. If a receipt shows a $50.00 subtotal and $3.88 of tax, the rate is 3.88 ÷ 50 × 100 = 7.76%, which rounds to the 7.75% Orange County rate once you allow for cent rounding.",
    },
    {
      q: "Why is my answer a cent off from the receipt?",
      a: "Registers round tax to the cent, sometimes per line and sometimes on the whole basket. Backing tax out of a rounded total can land a cent either side of the original price. That cent is rounding, not a different rate.",
    },
    {
      q: "What if the receipt has taxable and tax-exempt items?",
      a: "Only reverse the taxable part. Most states exempt groceries and prescription drugs, so subtract the exempt items from the total first, back the tax out of what is left, then add the exempt items back to get the full pre-tax spend.",
    },
    {
      q: "How do I reverse sales tax in Excel or Google Sheets?",
      a: "With the total in A2 and the rate as a percentage in B2, the price before tax is =ROUND(A2/(1+B2/100),2) and the tax is =A2-ROUND(A2/(1+B2/100),2). If B2 is already formatted as a percent, use =ROUND(A2/(1+B2),2).",
    },
  ];

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Reverse Sales Tax Calculator",
    url: URL,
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
      { "@type": "ListItem", position: 1, name: "Home", item: SALES_TAX_ORIGIN },
      { "@type": "ListItem", position: 2, name: "Sales Tax", item: `${SALES_TAX_ORIGIN}/sales-tax` },
      { "@type": "ListItem", position: 3, name: "Reverse Sales Tax Calculator", item: URL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} REVERSE SALES TAX CALCULATOR</div>
        <h1>Reverse Sales Tax <em>Calculator</em></h1>
        <div className="hero-intro">
          <p>
            Enter a total that already includes sales tax and the rate that was charged. The reverse sales tax
            calculator divides the total by 1 plus the rate and shows the original price before tax and how much of
            what you paid was tax.
          </p>
        </div>
        <SalesTaxCalculator
          defaultMode="remove"
          defaultRate={austin.rate}
          defaultAmount={exAustin.total}
          placeLabel={`${austin.name}, ${austin.stateAbbr}`}
          options={[
            { name: `${austin.name}, ${austin.stateAbbr}`, rate: austin.rate },
            ...pickerOptions.filter(o => o.name !== `${austin.name}, ${austin.stateAbbr}`),
          ]}
          optionLabel="City or county"
          rateHelp="Pick a city to load its rate, or type the rate printed on your receipt."
        />
        <div className="hero-more">
          <p>
            The default example is a {money.format(exAustin.total)} receipt in Austin, Texas, where the combined rate
            is {pct(austin.rate)}. Backing the tax out gives a {money.format(exAustin.price)} price and{" "}
            {money.format(exAustin.tax)} of tax. Switch to <strong>Add sales tax</strong> to go the other way.
          </p>
        </div>
        <div className="trust-row">
          <span>Total → price before tax</span>
          <span>{YEAR} published city rates</span>
          <span>Free to Use</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">THE FORMULA</p>
        <h2>How to Calculate Reverse Sales Tax</h2>
        <section>
          <p>
            Sales tax is worked out as a percentage of the price before tax and then added on. So the total is the
            price times (1 + rate), and reversing it means dividing the total by that same number. Subtracting the
            rate from the total does not undo it.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>What you want</th><th>Formula</th></tr></thead>
              <tbody>
                <tr><td>Price before tax</td><td>Total ÷ (1 + rate)</td></tr>
                <tr><td>Sales tax paid</td><td>Total − price before tax</td></tr>
                <tr><td>Sales tax paid, in one step</td><td>Total × rate ÷ (1 + rate)</td></tr>
                <tr><td>Rate, from a receipt</td><td>Tax ÷ price before tax × 100</td></tr>
              </tbody>
            </table>
          </div>
          <ul className="checklist">
            <li>Turn the rate into a decimal: {pct(austin.rate)} becomes {(austin.rate / 100).toFixed(4)}</li>
            <li>Add 1 to it: 1 + {(austin.rate / 100).toFixed(4)} = {exAustin.divisor.toFixed(4)}</li>
            <li>Divide the total by that number: {money.format(exAustin.total)} ÷ {exAustin.divisor.toFixed(4)} = {money.format(exAustin.price)}</li>
            <li>Subtract to get the tax: {money.format(exAustin.total)} − {money.format(exAustin.price)} = {money.format(exAustin.tax)}</li>
          </ul>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WORKED EXAMPLES</p>
        <h2>Reverse Sales Tax Examples</h2>
        <section>
          <p>
            Three receipts, each reversed with the combined rate published for that place. Every rate links to the
            city or county page it comes from.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Receipt</th><th>Total paid</th><th>Rate</th><th>÷</th><th>Price before tax</th><th>Tax</th></tr>
              </thead>
              <tbody>
                {[
                  { label: "Austin, TX", slug: austin.slug, ex: exAustin },
                  { label: "Orange County, CA", slug: orange.slug, ex: exOrange },
                  { label: "Los Angeles, CA", slug: la.slug, ex: exLa },
                ].map(row => (
                  <tr key={row.slug}>
                    <td><a className="text-link" href={`/sales-tax/${row.slug}`}>{row.label}</a></td>
                    <td>{money.format(row.ex.total)}</td>
                    <td>{pct(row.ex.rate)}</td>
                    <td>{row.ex.divisor.toFixed(5).replace(/0+$/, "")}</td>
                    <td>{money.format(row.ex.price)}</td>
                    <td>{money.format(row.ex.tax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The mistake to avoid: taking {pct(austin.rate)} off {money.format(exAustin.total)} gives{" "}
            {money.format(wrongAustin)}, not {money.format(exAustin.price)}. That shortcut always undershoots the
            real price, because the rate is being applied to a number that already contains the tax.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BY CITY</p>
        <h2>Sales Tax Inside a {money.format(RECEIPT)} Receipt, by City</h2>
        <section>
          <p>
            How much of a {money.format(RECEIPT)} tax-included total is sales tax in every city and county we
            publish, highest rate first. Use it as a quick reverse sales tax lookup, or multiply for larger totals.
          </p>
          <figure className="bracket-figure">
            <img
              src="/images/sales-tax/reverse.svg"
              alt={`Reverse sales tax calculator chart: price before tax and sales tax inside a $100 receipt for ${sorted.map(l => `${l.name} ${pct(l.rate)}`).join(", ")}`}
              width={880}
              height={470}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Each bar is a {money.format(RECEIPT)} tax-included total split into the price (blue) and the sales tax (orange).</figcaption>
          </figure>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Location</th><th>Rate</th><th>Price before tax</th><th>Tax in {money.format(RECEIPT)}</th></tr></thead>
              <tbody>
                {sorted.map(l => {
                  const price = preTaxFrom(RECEIPT, l.rate);
                  return (
                    <tr key={l.slug}>
                      <td><a className="text-link" href={`/sales-tax/${l.slug}`}>{l.name}, {l.stateAbbr}</a></td>
                      <td>{pct(l.rate)}</td>
                      <td>{money.format(price)}</td>
                      <td>{money.format(round2(RECEIPT - price))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BY STATE</p>
        <h2>Reverse Sales Tax at State Base Rates</h2>
        <section>
          <p>
            If you only know the state, these are the statewide base rates as of {stateSalesTax.effective}. Most
            states let cities and counties add their own tax, so the rate on a real receipt is usually higher. See
            every state on the <a className="text-link" href="/sales-tax#state-rates">sales tax rates by state</a>{" "}
            table.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>State</th><th>Base rate</th><th>Divide total by</th><th>Price in a {money.format(RECEIPT)} total</th></tr></thead>
              <tbody>
                {commonStates.map(s => (
                  <tr key={s.abbr}>
                    <td>{s.name}</td>
                    <td>{pct(s.rate)}</td>
                    <td>{(1 + s.rate / 100).toFixed(5).replace(/0+$/, "")}</td>
                    <td>{money.format(preTaxFrom(RECEIPT, s.rate))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHEN YOU NEED IT</p>
        <h2>When to Use a Reverse Sales Tax Calculator</h2>
        <section>
          <ul className="checklist">
            <li>Expense reports and bookkeeping that record the net price and the tax on separate lines</li>
            <li>Checking that a store charged the right rate for the address</li>
            <li>Setting a tax-included shelf price and working out what the item sells for before tax</li>
            <li>Splitting a shared bill when only some people&apos;s items were taxable</li>
            <li>Claiming a refund of sales tax charged on something that should have been exempt</li>
          </ul>
          <p>
            Reverse sales tax is a different calculation from grossing up a paycheck. To work out the gross pay needed
            for a target take-home amount, use the <a className="text-link" href="/gross-up-calculator">gross-up calculator</a>.
          </p>
        </section>
      </article>

      <div className="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Reverse Sales Tax Questions</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">SOURCES</p>
        <h2>Where the Rates Come From</h2>
        <section>
          <p>
            The city and county rates on this page are the combined rates published by each state&apos;s tax agency.
            The reverse sales tax formula itself is plain arithmetic and does not change by state.
          </p>
          <ul className="checklist">
            {sources.map(src => (
              <li key={src.agencyUrl}>
                {src.agency}:{" "}
                <a className="text-link" href={src.agencyUrl} target="_blank" rel="noopener noreferrer">{src.table}</a>
              </li>
            ))}
          </ul>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">MORE SALES TAX TOOLS</p>
        <h3>Sales tax rates and calculators</h3>
        <section>
          <div className="tool-links">
            <a href="/sales-tax"><b>Sales tax calculator</b><span>Rates by state and city →</span></a>
            <a href={`/sales-tax/${orange.slug}`}><b>Orange County sales tax</b><span>{pct(orange.rate)} and every city rate →</span></a>
            <a href={`/sales-tax/${la.slug}`}><b>Los Angeles sales tax</b><span>{pct(la.rate)} rate →</span></a>
            <a href={`/sales-tax/${austin.slug}`}><b>Austin sales tax</b><span>{pct(austin.rate)} rate →</span></a>
            <a href="/ohio-sales-tax-calculator"><b>Ohio</b><span>All 88 county rates →</span></a>
          </div>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>City rates from each state&apos;s published rate table; state base rates as of {stateSalesTax.effective}.</small></p>
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}
