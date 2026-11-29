import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SalesTaxCalculator from "../../components/SalesTaxCalculator";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";
import {
  countyHref,
  countyPageFor,
  pct,
  relatedSalesTaxLocations,
  salesTaxBySlug,
  salesTaxLocations,
  salesTaxPageFor,
  salesTaxUrl,
  statePaycheckPage,
  stateSalesTaxOverview,
} from "../../lib/salesTax";
import editorialRaw from "../../data/sales-tax-editorial.json";

const YEAR = "2026";

// Per-location copy, written individually for each city so sibling pages do not share
// templated prose. See app/data/sales-tax-editorial.json.
type Editorial = {
  intro: string;
  heroMore: string;
  sections: { h2: string; paragraphs: string[] }[];
  nearbyIntro: string;
  exemptionsIntro: string;
  exemptions: string[];
  metaDescription?: string;
  sourceNote: string;
  disclaimer: string;
  rateHelp: string;
  faqs: { q: string; a: string }[];
};
const editorial = (editorialRaw as { locations: Record<string, Editorial> }).locations;

export function generateStaticParams() {
  return salesTaxLocations.map(l => ({ location: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ location: string }> }): Promise<Metadata> {
  const { location } = await params;
  const p = salesTaxBySlug[location];
  const ed = editorial[location];
  if (!p) return {};
  const title = p.slug === "orange-county-ca"
    ? `Orange County Sales Tax 2026: ${pct(p.rate)} Rate by City`
    : `${p.name} Sales Tax ${YEAR} — ${pct(p.rate)} Rate & Calculator`;
  // Hand-written per location, kept in the 120-160 character range.
  const description = ed?.metaDescription
    ?? `${p.name}, ${p.stateAbbr} sales tax is ${pct(p.rate)} as of ${p.effective}.`;
  return {
    title,
    description,
    alternates: { canonical: `/sales-tax/${p.slug}` },
    robots: { index: true, follow: true },
    openGraph: { title, description, url: salesTaxUrl(p.slug), type: "website" },
  };
}

export default async function SalesTaxLocationPage({ params }: { params: Promise<{ location: string }> }) {
  const { location } = await params;
  const p = salesTaxBySlug[location];
  if (!p) notFound();
  const ed = editorial[location];

  const canonical = salesTaxUrl(p.slug);
  const faqs = ed?.faqs ?? [];
  const parent = countyPageFor(p);
  const paycheck = statePaycheckPage[p.stateAbbr];
  const overview = stateSalesTaxOverview[p.stateAbbr];
  const spotlight = (p.spotlight ?? []).map(slug => salesTaxBySlug[slug]).filter(Boolean);
  // County pages carry a city table, so let the calculator switch to any of those
  // city rates instead of forcing a manual rate edit. The first option is the
  // county baseline, which matches the calculator's pre-filled rate.
  const calculatorOptions = p.cities && p.cities.length > 0
    ? [{ name: `${p.name} (county baseline)`, rate: p.rate }, ...p.cities]
    : undefined;
  // Name cell in the city and nearby tables: linked when we publish a page for that city.
  const placeCell = (name: string) => {
    const page = salesTaxPageFor(name, p.stateAbbr);
    return page ? <a className="text-link" href={`/sales-tax/${page.slug}`}>{name}</a> : name;
  };

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${p.name} Sales Tax Calculator`,
    url: canonical,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: `Work out the ${pct(p.rate)} sales tax on any purchase in ${p.name}, ${p.stateAbbr}, or back the tax out of a total.`,
    dateModified: "2026-11-29",
    author: { "@type": "Organization", name: "Paycheck Atlas" },
    publisher: { "@type": "Organization", name: "Paycheck Atlas", url: "https://www.paycheckscalculator.org" },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paycheckscalculator.org" },
      { "@type": "ListItem", position: 2, name: "Sales Tax", item: "https://www.paycheckscalculator.org/sales-tax" },
      ...(parent
        ? [{ "@type": "ListItem", position: 3, name: `${parent.name} Sales Tax`, item: salesTaxUrl(parent.slug) }]
        : []),
      { "@type": "ListItem", position: parent ? 4 : 3, name: `${p.name} Sales Tax`, item: canonical },
    ],
  };

  return (
    <>
      <SiteHeader />
      <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      {faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {p.kind === "city" && (
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="/sales-tax">Sales tax rates</a>
          <span aria-hidden="true">/</span>
          <a href={countyHref(p)}>{p.county}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.name}</span>
        </nav>
      )}

      <section className="hero">
        <div className="eyebrow">{YEAR} {p.name.toUpperCase()} SALES TAX</div>
        <h1>{p.name} Sales Tax <em>{YEAR}</em></h1>
        <div className="hero-intro">
          <p>{ed?.intro}</p>
        </div>
        <SalesTaxCalculator
          defaultRate={p.rate}
          placeLabel={`${p.name}, ${p.stateAbbr}`}
          components={p.components}
          options={calculatorOptions}
          optionLabel="City"
          rateHelp={ed?.rateHelp}
        />
        <p style={{ marginTop: 10, fontSize: 13 }}>
          <a className="text-link" href="/sales-tax/rate-lookup">
            Check the rate for an exact address →
          </a>
        </p>
        <div className="hero-more">
          <p>{ed?.heroMore}</p>
          {parent && (
            <p>
              {p.name} is in {parent.name}. See the{" "}
              <a className="text-link" href={`/sales-tax/${parent.slug}`}>{parent.name} sales tax rate</a>{" "}
              ({pct(parent.rate)}) and how it varies city by city.
            </p>
          )}
        </div>
        <div className="trust-row">
          <span>{p.src.agencyShort} rates</span>
          <span>Effective {p.effective}</span>
          <span>Free to Use</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">RATE BREAKDOWN</p>
        <h2>{p.name} Sales Tax Rate, Broken Down</h2>
        <section>
          <figure className="bracket-figure">
            <img
              src={`/images/sales-tax/${p.slug}.svg`}
              alt={`${p.name} sales tax rate breakdown for ${YEAR}: ${pct(p.stateBase)} ${p.state} statewide base plus ${pct(p.district)} local tax, giving a combined ${pct(p.rate)}`}
              width={880}
              height={360}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              How the {pct(p.rate)} rate is built, and how it compares with the rates around it.
            </figcaption>
          </figure>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Component</th><th>Rate</th></tr>
              </thead>
              <tbody>
                {p.components ? (
                  p.components.map(c => (
                    <tr key={c.label}><td>{c.label}</td><td>{pct(c.rate)}</td></tr>
                  ))
                ) : (
                  <>
                    <tr><td>{p.state} statewide base rate</td><td>{pct(p.stateBase)}</td></tr>
                    <tr><td>District taxes in {p.name}</td><td>{pct(p.district)}</td></tr>
                  </>
                )}
                <tr className="rate-total">
                  <td><strong>Total {p.name} sales tax</strong></td>
                  <td><strong>{pct(p.rate)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 14, color: "#5f7485", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Effective {p.effective}.</strong> The state base is fixed; county and city district taxes are set
            locally and revised quarterly.{" "}
            {p.kind === "county"
              ? "City rates add their own districts on top of this county baseline."
              : "This city rate is the county baseline plus any city district tax."}
          </p>
        </section>
      </article>

      {ed?.sections.map(s => (
        <article className="long-seo" key={s.h2}>
          <p className="kicker">{p.stateAbbr} SALES TAX</p>
          <h2>{s.h2}</h2>
          <section>
            {s.paragraphs.map((text, i) => <p key={i}>{text}</p>)}
          </section>
        </article>
      ))}

      {spotlight.length > 0 && (
        <article className="long-seo">
          <p className="kicker">MORE {p.state.toUpperCase()} RATES</p>
          <h2>More {p.state} Sales Tax Rates</h2>
          <section>
            <p>
              These are the same-state pages closest to {p.name}. Compare the county baseline with the city rate
              before you price a purchase delivered across a boundary.
            </p>
            <div className="tool-links">
              {spotlight.map(other => (
                <a key={other.slug} href={`/sales-tax/${other.slug}`}>
                  <b>{other.name} sales tax</b>
                  <span>{pct(other.rate)} combined rate →</span>
                </a>
              ))}
            </div>
          </section>
        </article>
      )}

      {p.cities && p.cities.length > 0 && (
        <article className="long-seo">
          <p className="kicker">CITY BY CITY</p>
          <h2>{p.name} Sales Tax by City</h2>
          <section>
            <div className="table-wrap">
              <table>
                <thead><tr><th>City</th><th>Sales tax rate</th></tr></thead>
                <tbody>
                  {p.cities.map(c => (
                    <tr key={c.name}>
                      <td>{placeCell(c.name)}</td>
                      <td>{pct(c.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>
      )}

      {p.nearby.length > 0 && ed?.nearbyIntro && (
        <article className="long-seo">
          <p className="kicker">NEARBY RATES</p>
          <h2>How {p.name} Compares Nearby</h2>
          <section>
            <p>{ed.nearbyIntro}</p>
            <div className="table-wrap">
              <table>
                <thead><tr><th>City</th><th>Sales tax rate</th><th>vs {p.name}</th></tr></thead>
                <tbody>
                  <tr className="rate-total">
                    <td><strong>{p.name}</strong></td>
                    <td><strong>{pct(p.rate)}</strong></td>
                    <td>—</td>
                  </tr>
                  {p.nearby.map(c => {
                    const diff = Math.round((c.rate - p.rate) * 1000) / 1000;
                    return (
                      <tr key={c.name}>
                        <td>{placeCell(c.name)}</td>
                        <td>{pct(c.rate)}</td>
                        <td>{diff === 0 ? "same" : diff > 0 ? `+${pct(diff)}` : `−${pct(Math.abs(diff))}`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </article>
      )}

      {ed && (
        <article className="long-seo">
          <p className="kicker">TAXABLE OR NOT</p>
          <h2>What {p.name} Sales Tax Applies To</h2>
          <section>
            <p>{ed.exemptionsIntro}</p>
            <ul className="checklist">
              {ed.exemptions.map(item => <li key={item}>{item}</li>)}
            </ul>
          </section>
        </article>
      )}

      {faqs.length > 0 && (
        <div className="faq">
          <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
          <h2>{p.name} Sales Tax Questions</h2>
          {faqs.map((f, i) => (
            <details key={i}>
              <summary>{f.q}<span>+</span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      )}

      <article className="long-seo">
        <p className="kicker">RATE SOURCE</p>
        <h2>Where These Rates Come From</h2>
        <section>
          <p>
            {ed?.sourceNote}{" "}
            <a className="text-link" href={p.src.agencyUrl} target="_blank" rel="noopener noreferrer">
              {p.src.table}
            </a>
            , effective {p.effective}.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> {ed?.disclaimer}
          </p>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>Rate table effective: {p.effective}</small></p>
          <p><small>Last updated: November 29, 2026</small></p>
        </div>
      </article>

      <article className="long-seo">
        <p className="kicker">OTHER RATES</p>
        <h3>{p.state} sales tax rates near {p.name}</h3>
        <section>
          <div className="tool-links">
            {/* Nearest pages first (same county, then same state), so each page links its real neighbours. */}
            {relatedSalesTaxLocations(p).map(other => (
              <a key={other.slug} href={`/sales-tax/${other.slug}`}>
                <b>{other.name} sales tax</b>
                <span>{pct(other.rate)} →</span>
              </a>
            ))}
            {overview && (
              <a href={overview.href}>
                <b>{overview.name} sales tax rates overview</b>
                <span>All {overview.count} city and county pages →</span>
              </a>
            )}
            {paycheck && (
              <a href={paycheck.href}>
                <b>{paycheck.name} paycheck calculator</b>
                <span>Take-home pay in {p.name} after tax →</span>
              </a>
            )}
            <a href="/sales-tax/reverse"><b>Reverse sales tax</b><span>Back the {pct(p.rate)} out of a total →</span></a>
            <a href="/ohio-sales-tax-calculator"><b>Ohio</b><span>All 88 county rates →</span></a>
            <a href="/sales-tax"><b>All rates</b><span>Every city we publish →</span></a>
          </div>
        </section>
      </article>

      </main>
      <SiteFooter />
    </>
  );
}

