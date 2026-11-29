import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import {
  REVERSE_SALES_TAX_PATH,
  ohioRateSummary,
  ohioSalesTax,
  pct,
  preTaxFrom,
  salesTaxLocations,
  stateSalesTax,
  stateSalesTaxHref,
  taxOn,
} from "../lib/salesTax";

const YEAR = "2026";
const TITLE = `Sales Tax Rates by City and County ${YEAR} — Directory`;
const DESCRIPTION = `Browse ${YEAR} sales tax rates by state, county and city. California, Texas and Ohio pages with the state base, local district taxes, city rates and a calculator on every page.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/sales-tax" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.paycheckscalculator.org/sales-tax",
    type: "website",
  },
};

export default function SalesTaxHub() {
  const ohio = ohioRateSummary();
  const sorted = [...salesTaxLocations].sort((a, b) => b.rate - a.rate);
  const states = stateSalesTax.states;
  const noTaxStates = states.filter(s => s.rate === 0).map(s => s.name);
  const topState = [...states].sort((a, b) => b.rate - a.rate)[0];
  // City tables grouped by state so each state row in the state table can link down to them.
  const byState = ["CA", "TX"].map(abbr => ({
    abbr,
    name: states.find(s => s.abbr === abbr)?.name ?? abbr,
    rows: sorted.filter(l => l.stateAbbr === abbr),
  }));
  const counties = salesTaxLocations
    .filter(l => l.kind === "county")
    .map(c => ({
      county: c,
      cities: salesTaxLocations.filter(l => l.kind === "city" && l.stateAbbr === c.stateAbbr && l.county === c.county),
    }));
  const orange = salesTaxLocations.find(l => l.slug === "orange-county-ca")!;
  const exPrice = 80;
  const exTax = taxOn(exPrice, orange.rate);

  const faqs = [
    {
      q: "How is sales tax calculated in the US?",
      a: `Multiply the price before tax by the combined rate for the address, then add the result to the price. The combined rate is the state base rate plus any county, city and district taxes. An $${exPrice} purchase in Orange County at ${pct(orange.rate)} carries $${exTax.toFixed(2)} of tax, for a $${(exPrice + exTax).toFixed(2)} total.`,
    },
    {
      q: "Which states have no sales tax?",
      a: `${noTaxStates.join(", ")} have no statewide sales tax. Alaska lets boroughs and cities charge their own, and a few Montana resort towns levy a local resort tax, so a receipt there can still show tax.`,
    },
    {
      q: "Which state has the highest sales tax?",
      a: `${topState.name} has the highest statewide base rate at ${pct(topState.rate)}${states.filter(s => s.rate === topState.rate).length > 1 ? `, tied with ${states.filter(s => s.rate === topState.rate && s.abbr !== topState.abbr).map(s => s.name).join(", ")}` : ""}. Combined with local taxes, the highest rates are usually in Louisiana, Tennessee, Arkansas, Washington and parts of California, where some cities pass 10%.`,
    },
    {
      q: "How do I take sales tax out of a total?",
      a: `Divide the total by 1 plus the rate. $${(exPrice + exTax).toFixed(2)} ÷ ${(1 + orange.rate / 100).toFixed(4)} = $${preTaxFrom(exPrice + exTax, orange.rate).toFixed(2)}. The reverse sales tax calculator does this for any rate.`,
    },
    {
      q: "Is sales tax based on where I live or where I buy?",
      a: "For most purchases the rate follows the delivery address: in-store sales use the store's address and shipped orders use yours. A few states, including Texas, Ohio and Pennsylvania, source some in-state sales to the seller's location instead.",
    },
  ];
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
      { "@type": "ListItem", position: 2, name: "Sales Tax", item: "https://www.paycheckscalculator.org/sales-tax" },
    ],
  };
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    url: "https://www.paycheckscalculator.org/sales-tax",
    description: DESCRIPTION,
    hasPart: salesTaxLocations.map(l => ({
      "@type": "WebPage",
      name: `${l.name} sales tax`,
      url: `https://www.paycheckscalculator.org/sales-tax/${l.slug}`,
    })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">{YEAR} SALES TAX RATE DIRECTORY</div>
        <h1>Sales Tax Rates <em>by City and County</em></h1>
        <div className="hero-intro">
          <p>
            Pick a state or a city page. Every page carries the rate from the taxing agency&apos;s own table, the
            breakdown between the state base and the local districts, the effective date, and a calculator pre-filled
            with that rate. Open the closest city page and change the rate if your delivery address differs.
          </p>
        </div>
        <div className="tool-links">
          <a href="/california-sales-tax-rates"><b>California sales tax rates</b><span>All city and county pages →</span></a>
          <a href="/sales-tax/austin-tx"><b>Texas sales tax rates</b><span>Austin, Houston, Dallas and San Antonio →</span></a>
          <a href="/ohio-sales-tax-calculator"><b>Ohio sales tax rates</b><span>All {ohio.countyCount} counties →</span></a>
          <a href="/sales-tax/rate-lookup"><b>Check an exact address</b><span>Address or ZIP lookup for CA and TX →</span></a>
        </div>
        <div className="trust-row">
          <span>Official agency rate tables</span>
          <span>City and county pages</span>
          <span>Calculator on every page</span>
        </div>
        <div className="hero-more">
          <p>
            Only have the total? The <a className="text-link" href={REVERSE_SALES_TAX_PATH}>reverse sales tax calculator</a>{" "}
            works backward from a tax-included amount to the original price.
          </p>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">HOW IT WORKS</p>
        <h2>How US Sales Tax Is Calculated</h2>
        <section>
          <p>
            There is no federal sales tax in the United States. Each state sets its own base rate, and most let
            counties, cities and special districts (transit, stadium, library) add a slice on top. The rate on a
            receipt is the combined total of every layer that covers the address.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Layer</th><th>Orange County, CA example</th></tr></thead>
              <tbody>
                {(orange.components ?? [
                  { label: "California statewide base", rate: orange.stateBase },
                  { label: "District taxes", rate: orange.district },
                ]).map(c => (
                  <tr key={c.label}><td>{c.label}</td><td>{pct(c.rate)}</td></tr>
                ))}
                <tr className="rate-total">
                  <td><strong>Combined rate</strong></td>
                  <td><strong>{pct(orange.rate)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Sales tax = price before tax × combined rate. On an ${exPrice} purchase in{" "}
            <a className="text-link" href={`/sales-tax/${orange.slug}`}>Orange County</a> that is ${exPrice} ×{" "}
            {(orange.rate / 100).toFixed(4)} = ${exTax.toFixed(2)}, so the register charges ${(exPrice + exTax).toFixed(2)}.
            Going the other way, total ÷ (1 + rate) gives the price back; that is what the{" "}
            <a className="text-link" href={REVERSE_SALES_TAX_PATH}>reverse sales tax calculator</a> does.
          </p>
          <ul className="checklist">
            <li>To add tax: multiply the pre-tax price by the rate, then add the result to the price</li>
            <li>To remove tax: divide the tax-inclusive total by 1 plus the rate</li>
            <li>For most sales the rate follows the delivery address, not the billing address</li>
            <li>A few states (Texas, Ohio, Pennsylvania among them) use the seller&apos;s location for some in-state sales</li>
            <li>District taxes change quarterly, so a rate from last year may no longer be correct</li>
            <li>Groceries and prescription drugs are exempt in most states, with prepared food usually taxable</li>
            <li>If an online seller charged no tax, you may owe the same rate as use tax to your state</li>
          </ul>
        </section>
      </article>

      <article className="long-seo" id="state-rates">
        <p className="kicker">BY STATE</p>
        <h2>Sales Tax Rates by State ({YEAR})</h2>
        <section>
          <p>
            Statewide base rates as of {stateSalesTax.effective}. {noTaxStates.length} states have no statewide sales
            tax; {topState.name} has the highest base rate at {pct(topState.rate)}. Where local taxes apply, the rate
            you pay is higher than the base, so use the city rates further down or the rate on your receipt.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>State</th><th>Base rate</th><th>Local taxes added?</th></tr></thead>
              <tbody>
                {states.map(st => {
                  const href = stateSalesTaxHref(st.abbr);
                  return (
                    <tr key={st.abbr}>
                      <td>{href ? <a className="text-link" href={href}>{st.name}</a> : st.name}</td>
                      <td>{pct(st.rate)}</td>
                      <td>
                        {st.local === "yes" ? "Yes" : st.local === "resort" ? "Resort towns only" : "No"}
                        {st.note && <small style={{ display: "block", color: "#667a8a" }}>{st.note}</small>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            Rates are taken from each state revenue department and can change mid-year. Confirm with the state before
            filing or invoicing.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BY CITY AND COUNTY</p>
        <h2>Sales Tax Rates by City and County</h2>
        <section>
          <figure className="bracket-figure">
            <img
              src="/images/sales-tax/index.svg"
              alt={`Sales tax calculator rate comparison for ${YEAR}: combined sales tax rates for ${sorted.map(l => `${l.name} ${pct(l.rate)}`).join(", ")}`}
              width={880}
              height={360}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Published combined sales tax rates for every city and county on this site, highest first.</figcaption>
          </figure>
          <p>
            Each page below carries the rate from the taxing agency&apos;s own table, the breakdown between the state
            base and local district taxes, and a calculator pre-filled with that rate.
          </p>
          {byState.map(group => (
            <div key={group.abbr} id={`rates-${group.abbr.toLowerCase()}`}>
              <h3>{group.name} sales tax rates by city and county</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Location</th><th>County</th><th>Sales tax rate</th><th>Tax on $100</th></tr>
                  </thead>
                  <tbody>
                    {group.rows.map(l => (
                      <tr key={l.slug}>
                        <td><a className="text-link" href={`/sales-tax/${l.slug}`}>{l.name} sales tax</a></td>
                        <td>{l.kind === "county" ? "Countywide" : l.county}</td>
                        <td>{pct(l.rate)}</td>
                        <td>${taxOn(100, l.rate).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <h3>Ohio sales tax rates by county</h3>
          <p>
            Ohio&apos;s {pct(ohioSalesTax.stateBase)} state rate plus county taxes gives combined rates from{" "}
            {pct(ohio.min)} to {pct(ohio.max)} across all {ohio.countyCount} counties; the most common is{" "}
            {pct(ohio.mostCommon)}. Every county is on the{" "}
            <a className="text-link" href="/ohio-sales-tax-calculator">Ohio sales tax calculator</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">COUNTY RATES</p>
        <h2>County Sales Tax Rates and the Cities Inside Them</h2>
        <section>
          <p>
            A county page carries the countywide rate and a city-by-city table, because cities inside the same county
            often add their own district tax. Start from the county when you are not sure which city rate applies.
          </p>
          {counties.map(({ county, cities }) => (
            <p key={county.slug}>
              <a className="text-link" href={`/sales-tax/${county.slug}`}><strong>{county.name} sales tax</strong></a>{" "}
              — {pct(county.rate)} countywide.
              {cities.length > 0 && (
                <>
                  {" "}City pages:{" "}
                  {cities.map((c, i) => (
                    <span key={c.slug}>
                      {i > 0 && ", "}
                      <a className="text-link" href={`/sales-tax/${c.slug}`}>{c.name}</a> ({pct(c.rate)})
                    </span>
                  ))}
                  .
                </>
              )}
            </p>
          ))}
          <p style={{ marginTop: 20, color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            Sales tax is separate from the payroll taxes that come out of a paycheck. If you are trying to work out
            take-home pay instead, use the <a className="text-link" href="/">paycheck calculator</a>.
          </p>
        </section>
      </article>

      <div className="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Sales Tax Calculator FAQ</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">SOURCES</p>
        <h2>Where These Sales Tax Rates Come From</h2>
        <section>
          <p>
            City and county rates come from the tax agency in each state, and the calculator is pre-filled from those
            tables. State base rates are as of {stateSalesTax.effective}.
          </p>
          <ul className="checklist">
            {[...new Map(salesTaxLocations.map(l => [l.src.agencyUrl, l.src])).values()].map(src => (
              <li key={src.agencyUrl}>
                {src.agency}:{" "}
                <a className="text-link" href={src.agencyUrl} target="_blank" rel="noopener noreferrer">{src.table}</a>
              </li>
            ))}
            <li>
              {ohioSalesTax.agency}:{" "}
              <a className="text-link" href={ohioSalesTax.agencyUrl} target="_blank" rel="noopener noreferrer">{ohioSalesTax.table}</a>
            </li>
          </ul>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">SALES TAX TOOLS</p>
        <h3>Sales tax calculators</h3>
        <section>
          <div className="tool-links">
            <a href={REVERSE_SALES_TAX_PATH}><b>Reverse sales tax calculator</b><span>Total → price before tax →</span></a>
            <a href={`/sales-tax/${orange.slug}`}><b>Orange County sales tax</b><span>{pct(orange.rate)} and city rates →</span></a>
            <a href="/ohio-sales-tax-calculator"><b>Ohio sales tax calculator</b><span>All {ohio.countyCount} county rates →</span></a>
          </div>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
