import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import {
  countyAnchor,
  countyGroups,
  pct,
  salesTaxLocations,
  statePaycheckPage,
} from "../lib/salesTax";

const YEAR = "2026";
const caLocations = salesTaxLocations.filter(l => l.stateAbbr === "CA");
const caGroups = countyGroups().filter(g => g.stateAbbr === "CA");
const minRate = Math.min(...caLocations.map(l => l.rate));
const maxRate = Math.max(...caLocations.map(l => l.rate));
const TITLE = `California Sales Tax Rates ${YEAR} — All City and County Pages`;
const DESCRIPTION = `California sales tax rates for ${YEAR}: the 7.25% state base plus county and city district taxes. Browse all ${caLocations.length} city and county pages from ${pct(minRate)} to ${pct(maxRate)}.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/california-sales-tax-rates" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.paycheckscalculator.org/california-sales-tax-rates",
    type: "website",
  },
};

export default function CaliforniaSalesTaxOverview() {
  const canonical = "https://www.paycheckscalculator.org/california-sales-tax-rates";
  const paycheck = statePaycheckPage.CA;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    url: canonical,
    description: DESCRIPTION,
    isPartOf: { "@type": "WebSite", url: "https://www.paycheckscalculator.org" },
    about: { "@type": "Thing", name: "California sales tax rates" },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paycheckscalculator.org" },
      { "@type": "ListItem", position: 2, name: "Sales Tax", item: "https://www.paycheckscalculator.org/sales-tax" },
      { "@type": "ListItem", position: 3, name: "California Sales Tax Rates", item: canonical },
    ],
  };
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "California sales tax rates by city and county",
    numberOfItems: caLocations.length,
    itemListElement: caLocations.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="/sales-tax">Sales tax rates</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">California</span>
        </nav>

        <section className="hero">
          <div className="eyebrow">{YEAR} CALIFORNIA SALES TAX</div>
          <h1>California Sales Tax Rates <em>{YEAR}</em></h1>
          <div className="hero-intro">
            <p>
              California&apos;s 7.250% statewide base is only the starting point. County and city district taxes push the
              combined rate from {pct(minRate)} in unincorporated Ventura County to {pct(maxRate)} in Pasadena and Long
              Beach. This page groups every city and county rate we publish so you can compare the page for your
              delivery address.
            </p>
          </div>
          <div className="trust-row">
            <span>{caLocations.length} city and county pages</span>
            <span>Rates effective July 1, 2026</span>
            <span>CDTFA source tables</span>
          </div>
        </section>

        <article className="long-seo">
          <p className="kicker">RATE RANGE</p>
          <h2>California Sales Tax at a Glance</h2>
          <section>
            <p>
              The state base is {pct(7.25)}. Districts add between 0 and 3.5 points on top, which is why two addresses
              in the same county can carry different rates. The published pages on this site run from {pct(minRate)} to{" "}
              {pct(maxRate)}.
            </p>
            <div className="info-grid">
              <article><h3>Lowest published rate</h3><p><strong>{pct(minRate)}</strong> — Ventura County, which sits at the state base with no countywide district tax.</p></article>
              <article><h3>Highest published rate</h3><p><strong>{pct(maxRate)}</strong> — Pasadena and Long Beach, where Los Angeles County districts plus city districts combine.</p></article>
              <article><h3>State base</h3><p><strong>{pct(7.25)}</strong> — the same everywhere in California. Every difference above it is a local district tax.</p></article>
            </div>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">ALL CALIFORNIA PAGES</p>
          <h2>California Sales Tax by County and City</h2>
          <section>
            <p>
              County names link to their own rate page where we publish one, otherwise to the county grouping on the
              national directory; city names link to the city page. Every page carries the state base, the county and
              city district breakdown, the effective date and a calculator pre-filled with that rate.
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>County</th><th>City or county page</th><th>Combined rate</th></tr>
                </thead>
                <tbody>
                  {caGroups.map(group => (
                    <tr key={group.key}>
                      <td>
                        {group.page
                          ? <a className="text-link" href={`/sales-tax/${group.page.slug}`}>{group.county}</a>
                          : <a className="text-link" href={`/sales-tax#${countyAnchor(group.county)}`}>{group.county}</a>}
                      </td>
                      <td>
                        {group.cities.length > 0
                          ? group.cities.map((city, i) => (
                              <span key={city.slug}>
                                {i > 0 && " · "}
                                <a className="text-link" href={`/sales-tax/${city.slug}`}>{city.name}</a>
                              </span>
                            ))
                          : group.page
                            ? <a className="text-link" href={`/sales-tax/${group.page.slug}`}>Countywide rate page</a>
                            : <span>No published city pages</span>}
                      </td>
                      <td>
                        {group.cities.length > 0
                          ? (() => {
                              const min = Math.min(...group.cities.map(c => c.rate));
                              const max = Math.max(...group.cities.map(c => c.rate));
                              return min === max ? pct(min) : `${pct(min)} – ${pct(max)}`;
                            })()
                          : group.page ? pct(group.page.rate) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">HOW THE RATE IS BUILT</p>
          <h2>How California Sales Tax Is Built</h2>
          <section>
            <p>
              California starts every address with a 7.250% statewide base. That base is not a single state
              programme: it includes the 1.250% that every city and county receives, plus the state&apos;s own share.
              Everything above 7.250% is a district tax approved for a specific county, city or special district.
            </p>
            <p>
              County district taxes apply across the county, including unincorporated areas. City district taxes
              apply only inside the city limits. A special district — a transit authority, a library district, a
              hospital district — can cover a shape that follows neither the city nor the county line. The combined
              rate is the sum of every layer that covers the delivery address.
            </p>
            <p>
              Los Angeles is a useful example: 7.250% state plus 2.500% of Los Angeles County districts gives the
              9.750% county figure, and the City of Los Angeles adds no city district of its own. Torrance sits in the
              same county but adds a 0.500% city district, which is why its combined rate is 10.250%. Alameda County
              starts at 10.250% because its countywide district layer is 3.000%, before any city adds another half
              point.
            </p>
            <p>
              That structure is why a county name is never a complete answer. Two addresses with the same mailing city
              can fall in different tax jurisdictions, and two cities in the same county can be a full point apart. The
              rate table on each city page breaks the combined figure into its state, county and city pieces so the
              arithmetic is visible rather than asserted.
            </p>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">BY REGION</p>
          <h2>California Sales Tax Rates by Region</h2>
          <section>
            <p>
              <strong>Bay Area.</strong> San Francisco, a consolidated city and county, is at 8.625%. San Jose is at
              10.000% after a 0.250% city district on top of Santa Clara County&apos;s 9.750%. Alameda County is the high
              end of the region: 10.250% in unincorporated areas and 10.750% in Oakland, San Leandro and Newark.
            </p>
            <p>
              <strong>Los Angeles and Orange County.</strong> Los Angeles is at 9.750%; Torrance adds a half point to
              10.250%; Pasadena and Long Beach reach 10.500%. Orange County is much lower at 7.750%, and Anaheim and
              Costa Mesa sit at that county figure because neither adds a city district.
            </p>
            <p>
              <strong>Inland Empire.</strong> San Bernardino County starts at 7.750%, the City of San Bernardino is at
              8.750%, and some addresses reach 10.250%. Riverside County also starts at 7.750%, while the City of
              Riverside and most southwest county cities are at 8.750%.
            </p>
            <p>
              <strong>Central Valley, San Diego and the Coachella Valley.</strong> Fresno is at 8.350% and Sacramento
              at 8.750%. San Diego is at 7.750%. Coachella Valley addresses generally sit at 8.750%, with some
              districts pushing a few addresses to 9.250%.
            </p>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">HIGH AND LOW</p>
          <h2>The Highest and Lowest Rates We Publish</h2>
          <section>
            <p>
              The lowest published rate on this site is Ventura County at 7.250%, which is the state base with no
              countywide district tax. San Diego and Orange County are next at 7.750%. The highest are Pasadena and
              Long Beach at 10.500%, followed by Torrance at 10.250% and Alameda County&apos;s city tier at 10.750%.
            </p>
            <p>
              The full spread is 3.250 percentage points, from 7.250% to 10.500%. On a $1,000 purchase that is $32.50
              of difference, and on a $40,000 vehicle it is $1,300 before the registration-address rule is applied.
              The gap is not a measure of local services being better or worse; it is the accumulation of district
              taxes that voters approved for specific purposes.
            </p>
            <p>
              A rate can also move without any state action. A city can pass a new district tax, a county can extend a
              transit measure, or a special district can expire. That is why every page on this site carries an
              effective date and a source note, and why a rate from a previous quarter should be treated as a
              starting point rather than a final answer.
            </p>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">TAXABLE OR NOT</p>
          <h2>What Is Exempt From California Sales Tax</h2>
          <section>
            <p>
              California&apos;s sales tax base is narrower than the receipt total suggests. Unprepared groceries,
              prescription medicines and most services are outside the tax, while prepared food, restaurant meals,
              furniture, electronics and most tangible goods are inside it. The local rate changes the percentage; it
              does not change which goods are covered.
            </p>
            <ul className="checklist">
              <li>Unprepared groceries are exempt; hot prepared food and restaurant meals are taxable</li>
              <li>Prescription drugs are exempt; most over-the-counter medicines are taxable</li>
              <li>Professional services and repair labour are generally not subject to sales tax</li>
              <li>Specified digital products, such as prewritten software and digital books, can be taxable</li>
              <li>Vehicles are taxed at the registration address, not the dealership address</li>
              <li>District taxes change quarterly, so confirm the current rate before a large purchase</li>
            </ul>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">READING THE TABLE</p>
          <h2>How to Use the County and City Table</h2>
          <section>
            <p>
              The table groups every published California page by county. The county column links to a dedicated
              county rate page where one exists; where we do not publish a separate county page, it links to the
              county grouping on the national directory. The middle column links each city page, and the right column
              shows the range of city rates inside that county.
            </p>
            <p>
              A county with one city link does not mean only one city exists. It means we publish one city page in
              that county so far. The county row is still useful because it shows the baseline that every city in the
              county starts from. A county with several city links shows the spread directly: Los Angeles County runs
              from 9.750% to 10.500%, while Orange County is flat at 7.750% across the cities we publish.
            </p>
            <p>
              For a specific delivery address, open the city page and check its rate breakdown. If the address is
              unincorporated, use the county page where one exists or the county row as a starting point. If the
              address is inside a city, use the city figure even if the mailing address uses a different city name.
              The calculator on each page lets you replace the rate with the exact figure for the address.
            </p>
          </section>
        </article>

        <div className="faq">
          <p className="kicker" style={{ textAlign: "center" }}>COMMON QUESTIONS</p>
          <h2>California Sales Tax Questions</h2>
          <details>
            <summary>What is the highest sales tax rate in California?<span>+</span></summary>
            <p>Among the pages published here, Pasadena and Long Beach are highest at 10.500%. Torrance is 10.250%, and Alameda County&apos;s city tier is 10.750%. Some addresses outside this set can be higher where a special district adds another layer.</p>
          </details>
          <details>
            <summary>What is the lowest sales tax rate in California?<span>+</span></summary>
            <p>The lowest published rate on this site is Ventura County at 7.250%, which is the state base with no countywide district tax. San Diego and Orange County are next at 7.750%.</p>
          </details>
          <details>
            <summary>Why is Los Angeles 9.750% if the state base is 7.250%?<span>+</span></summary>
            <p>The extra 2.500% is Los Angeles County district taxes, including the Measure A levy that replaced Measure H in April 2025. The City of Los Angeles adds no city district of its own, so the city and county figures match.</p>
          </details>
          <details>
            <summary>Are groceries taxed in California?<span>+</span></summary>
            <p>Unprepared groceries are exempt. Hot prepared food, restaurant meals and food eaten on the premises are taxable at the combined city rate. The same rule applies in every city on this page.</p>
          </details>
          <details>
            <summary>Do online orders use the California rate?<span>+</span></summary>
            <p>They use the rate for the delivery address. A marketplace seller registered in California should collect that rate; if it does not, the buyer may owe California use tax at the same combined rate.</p>
          </details>
        </div>

        <article className="long-seo">
          <p className="kicker">KEEP GOING</p>
          <h2>California Paycheck and Sales Tax Tools</h2>
          <section>
            <div className="tool-links">
              {paycheck && (
                <a href={paycheck.href}>
                  <b>California paycheck calculator</b>
                  <span>Take-home pay after federal tax, CA income tax and SDI →</span>
                </a>
              )}
              <a href="/sales-tax/rate-lookup">
                <b>Check an exact address</b>
                <span>Address or ZIP lookup for California and Texas →</span>
              </a>
              <a href="/sales-tax">
                <b>All sales tax rates</b>
                <span>Every state, county and city page →</span>
              </a>
              <a href="/ohio-sales-tax-calculator">
                <b>Ohio sales tax calculator</b>
                <span>All 88 county rates →</span>
              </a>
              <a href="/methodology">
                <b>Rate sources and methodology</b>
                <span>How the CDTFA tables are applied →</span>
              </a>
            </div>
            <p style={{ marginTop: 20, color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
              Sales tax follows the delivery address. If you are checking a paycheck rather than a purchase, start with
              the <a className="text-link" href="/california-paycheck-calculator">California paycheck calculator</a>.
            </p>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">HOW TO USE THIS PAGE</p>
          <h2>Pick the City, Not the County</h2>
          <section>
            <ul className="checklist">
              <li>Start with the county baseline, then check whether the city adds its own district tax</li>
              <li>Use the delivery address for an online order; the seller&apos;s location does not set the rate</li>
              <li>Vehicles are taxed at the registration address, not the dealership address</li>
              <li>District taxes change quarterly, so confirm the effective date before pricing a large purchase</li>
              <li>Unprepared groceries and prescription drugs are exempt statewide; prepared food is taxable</li>
            </ul>
          </section>
        </article>

        <div className="reviewer" style={{ maxWidth: 920, margin: "0 auto 60px", padding: "0 28px" }}>
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Rates effective July 1, 2026 · {caLocations.length} California pages</small></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
