import type { Metadata } from "next";
import RateLookup from "../../components/RateLookup";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";

const YEAR = "2026";
const TITLE = `Sales Tax Rate Lookup by Address or ZIP — ${YEAR}`;
const DESCRIPTION =
  "Look up the combined sales tax rate for a California or Texas street address or ZIP code. Get the state, county, city and special-district breakdown, the effective date and the official source.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/sales-tax/rate-lookup" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.paycheckscalculator.org/sales-tax/rate-lookup",
    type: "website",
  },
};

export default function RateLookupPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paycheckscalculator.org" },
      { "@type": "ListItem", position: 2, name: "Sales Tax", item: "https://www.paycheckscalculator.org/sales-tax" },
      { "@type": "ListItem", position: 3, name: "Rate Lookup", item: "https://www.paycheckscalculator.org/sales-tax/rate-lookup" },
    ],
  };
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: "https://www.paycheckscalculator.org/sales-tax/rate-lookup",
    description: DESCRIPTION,
    dateModified: "2026-11-29",
    author: { "@type": "Organization", name: "Paycheck Atlas" },
    publisher: { "@type": "Organization", name: "Paycheck Atlas" },
  };

  return (
    <>
      <SiteHeader />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="/sales-tax">Sales tax rates</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Address lookup</span>
        </nav>

        <section className="hero">
          <div className="eyebrow">{YEAR} SALES TAX RATE LOOKUP</div>
          <h1>Sales Tax Rate <em>by Address or ZIP</em></h1>
          <div className="hero-intro">
            <p>
              Enter a California or Texas street address to get the combined rate that applies at that delivery
              point, with the state, county, city and special-district pieces shown separately. ZIP-only lookup is
              available too, but a ZIP that crosses a city boundary is only an estimate.
            </p>
          </div>
          <RateLookup />
          <div className="trust-row">
            <span>CDTFA + Texas Comptroller sources</span>
            <span>Address-level where available</span>
            <span>No sign-up required</span>
          </div>
        </section>

        <article className="long-seo">
          <p className="kicker">HOW IT WORKS</p>
          <h2>How the Address Lookup Works</h2>
          <section>
            <p>
              A sales tax rate is attached to a place, not to a ZIP code or a mailing city. The lookup first sends
              the street address to the U.S. Census geocoder to get a latitude and longitude. It then queries the
              official tax boundary layer for that point.
            </p>
            <p>
              In California the boundary layer is the CDTFA sales and use tax rate service, the same data behind the
              state&apos;s Find Your Tax Rate tool. In Texas the lookup intersects the Comptroller&apos;s city, county,
              transit and special-district boundaries, then sums the local codes against the Comptroller&apos;s
              October 2026 local rate table.
            </p>
            <p>
              The result separates the state base from the local layers. California&apos;s state base is 7.250%; Texas&apos;s
              is 6.250% with a 2.000% local cap. If the lookup returns a rate that differs from a published page on
              this site, the result note says so and shows both figures.
            </p>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">ADDRESS VS ZIP</p>
          <h2>Why a ZIP Code Is Not Always Enough</h2>
          <section>
            <p>
              A ZIP code is a postal delivery area, not a tax jurisdiction. One ZIP can cover an incorporated city,
              an unincorporated county island and a special district with different rates. A ZIP-only lookup uses
              the centroid of the ZIP code, so it can return the rate for the middle of the ZIP rather than the rate
              for your address.
            </p>
            <p>
              Use a street address for a large purchase or a business filing. Use ZIP only when you need a quick
              planning estimate or when the address is not yet assigned. The result labels which method was used.
            </p>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">COVERAGE</p>
          <h2>California and Texas First</h2>
          <section>
            <p>
              The lookup currently covers California and Texas, the two states where this site publishes city and
              county sales tax pages and where the state revenue departments publish address-level boundary data.
              Ohio remains on the state&apos;s own rate finder; the Ohio calculator page links to the official source.
            </p>
            <div className="tool-links">
              <a href="/california-sales-tax-rates">
                <b>California sales tax rates</b>
                <span>All city and county pages →</span>
              </a>
              <a href="/sales-tax">
                <b>All sales tax rates</b>
                <span>National directory by state and county →</span>
              </a>
              <a href="/california-paycheck-calculator">
                <b>California paycheck calculator</b>
                <span>Take-home pay after income tax and SDI →</span>
              </a>
              <a href="/texas-paycheck-calculator">
                <b>Texas paycheck calculator</b>
                <span>No state income tax, federal and FICA only →</span>
              </a>
            </div>
          </section>
        </article>

        <article className="long-seo">
          <p className="kicker">ACCURACY</p>
          <h2>What the Number Means</h2>
          <section>
            <ul className="checklist">
              <li>The rate is the combined state, county, city and special-district rate for the delivery point</li>
              <li>It does not decide whether a specific item is taxable; groceries and prescriptions are common exemptions</li>
              <li>District taxes change quarterly, so the effective date in the result matters</li>
              <li>A vehicle is taxed at the registration address, which may differ from the dealership address</li>
              <li>An online order uses the ship-to address, not the seller&apos;s location</li>
            </ul>
            <p style={{ marginTop: 20, color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
              For official confirmation, use the{" "}
              <a className="text-link" href="https://cdtfa.ca.gov/taxes-and-fees/rates.aspx" target="_blank" rel="noopener noreferrer">
                CDTFA rate table
              </a>{" "}
              or the{" "}
              <a className="text-link" href="https://comptroller.texas.gov/taxes/sales/" target="_blank" rel="noopener noreferrer">
                Texas Comptroller sales tax resources
              </a>
              . This lookup is a planning tool, not tax advice.
            </p>
          </section>
        </article>

        <div className="reviewer" style={{ maxWidth: 920, margin: "0 auto 60px", padding: "0 28px" }}>
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Last updated: November 29, 2026</small></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
