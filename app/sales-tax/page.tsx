import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { countyAnchor, countyGroups, ohioRateSummary, ohioSalesTax, pct, salesTaxLocations, stateSalesTaxOverview } from "../lib/salesTax";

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
  const caOverview = stateSalesTaxOverview.CA;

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
    <>
      <SiteHeader />
      <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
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
          {caOverview && (
            <a href={caOverview.href}>
              <b>California sales tax rates</b>
              <span>All {caOverview.count} city and county pages →</span>
            </a>
          )}
          <a href="/sales-tax/austin-tx">
            <b>Texas sales tax rates</b>
            <span>Austin, Houston, Dallas and San Antonio →</span>
          </a>
          <a href="/ohio-sales-tax-calculator">
            <b>Ohio sales tax rates</b>
            <span>All {ohio.countyCount} counties →</span>
          </a>
          <a href="/sales-tax/rate-lookup">
            <b>Check an exact address</b>
            <span>Address or ZIP lookup for CA and TX →</span>
          </a>
        </div>
        <div className="trust-row">
          <span>Official agency rate tables</span>
          <span>City and county pages</span>
          <span>Calculator on every page</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">RATES WE PUBLISH</p>
        <h2>Sales Tax Rates by City and County</h2>
        <section>
          <figure className="bracket-figure">
            <img
              src="/images/sales-tax/index.svg"
              alt={`Sales tax rate comparison for ${YEAR}: combined sales tax rates for ${sorted.map(l => `${l.name} ${pct(l.rate)}`).join(", ")}`}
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
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Location</th><th>State</th><th>Sales tax rate</th></tr>
              </thead>
              <tbody>
                {sorted.map(l => (
                  <tr key={l.slug}>
                    <td><a className="text-link" href={`/sales-tax/${l.slug}`}>{l.name}</a></td>
                    <td>{l.state}</td>
                    <td>{pct(l.rate)}</td>
                  </tr>
                ))}
                <tr>
                  <td><a className="text-link" href="/ohio-sales-tax-calculator">Ohio — all {ohio.countyCount} counties</a></td>
                  <td>Ohio</td>
                  <td>{pct(ohio.min)} – {pct(ohio.max)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BY COUNTY</p>
        <h2>Sales Tax Rates by County</h2>
        <section>
          <p>
            Cities inherit the county baseline and then add — or do not add — their own district taxes. Grouping the
            published rates by county shows which cities sit at the county figure and which have moved above it. A
            county name links to its own rate page where we publish one.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>City</th><th>State</th><th>Sales tax rate</th></tr>
              </thead>
              {countyGroups().map(group => (
                <tbody key={group.key} id={countyAnchor(group.county)}>
                  <tr>
                    <th colSpan={3}>
                      {group.page
                        ? <a className="text-link" href={`/sales-tax/${group.page.slug}`}>{group.county} rate</a>
                        : `${group.county} rates`}
                    </th>
                  </tr>
                  {group.cities.map(l => (
                    <tr key={l.slug}>
                      <td><a className="text-link" href={`/sales-tax/${l.slug}`}>{l.name}</a></td>
                      <td>{l.stateAbbr}</td>
                      <td>{pct(l.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW IT WORKS</p>
        <h2>How Sales Tax Is Calculated</h2>
        <section>
          <p>
            A combined sales tax rate is a state base rate plus whatever local and district taxes apply at the delivery
            address. In California the statewide base is {pct(7.25)} and districts add on top of it; in Texas the state
            rate is {pct(6.25)} with local taxes capped at {pct(2)}; in Ohio the state rate is{" "}
            {pct(ohioSalesTax.stateBase)} and each county adds its own.
          </p>
          <ul className="checklist">
            <li>To add tax: multiply the pre-tax price by the rate, then add the result to the price</li>
            <li>To remove tax: divide the tax-inclusive total by 1 plus the rate</li>
            <li>The rate follows the delivery address, not the billing address or the seller&apos;s location</li>
            <li>District taxes change quarterly, so a rate from last year may no longer be correct</li>
            <li>Groceries and prescription drugs are exempt in most states, with prepared food usually taxable</li>
          </ul>
          <p style={{ marginTop: 20, color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            Sales tax is separate from the payroll taxes that come out of a paycheck. If you are trying to work out
            take-home pay instead, use the <a className="text-link" href="/">paycheck calculator</a>.
          </p>
        </section>
      </article>

      </main>
      <SiteFooter />
    </>
  );
}
