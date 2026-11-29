import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import IncomeCalculator from "../components/IncomeCalculator";
import { incomeCopy } from "../content/incomeCalculator";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";

// Gross-pay conversion only. Take-home pay belongs to the paycheck calculators and
// every state page; this page must never answer "after tax" or it competes with them.

const HOURS_PER_YEAR = 2080; // 40 hours × 52 weeks
const SALARY_ROWS = [40000, 50000, 60000, 75000, 100000, 150000];
const HOURS_ROWS = [50000, 60000, 75000, 100000];
const HOURLY_ROWS = [15, 18, 20, 25, 30, 35, 40, 50];

const CARD_HREFS = [
  "/texas-paycheck-calculator",
  "/california-paycheck-calculator",
  "/new-york-paycheck-calculator",
  "/state-paycheck-calculators",
];

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1000 && n % 1 !== 0 ? 2 : 0 }).format(n);

const SECTION_ORDER = [
  incomeCopy.sections.incomeCalculator,
  incomeCopy.sections.salary,
] as const;

const SEO: StandaloneSeo = {
  slug: "income-calculator",
  title: incomeCopy.meta.title,
  description: incomeCopy.meta.description,
  crumb: "Income Calculator",
  appName: "Income Calculator",
  faqs: incomeCopy.sections.faq.items.map((item) => ({ q: item.q, a: item.a })),
};

export const metadata: Metadata = standaloneMetadata(SEO);

export default function IncomeCalculatorPage() {
  const schemas = standaloneSchemas(SEO);
  const s = incomeCopy.sections;

  return (
    <main>
      {schemas.map((x, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(x) }} />
      ))}

      <SiteHeader />

      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <span>Income Calculator</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">{incomeCopy.hero.eyebrow}</div>
        <h1>{incomeCopy.hero.h1}</h1>
        <p className="hero-copy">{incomeCopy.hero.lede}</p>
      </section>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 20px 40px" }}>
        <IncomeCalculator />
      </div>

      {SECTION_ORDER.map((section, idx) => (
        <article className="long-seo" key={section.h2}>
          <p className="kicker">{section.kicker}</p>
          <h2>{section.h2}</h2>
          <section>
            {section.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
            {idx === 0 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{incomeCopy.state.tables.salary[0]}</th>
                      <th>Monthly</th>
                      <th>Biweekly (26)</th>
                      <th>Weekly (52)</th>
                      <th>Hourly (2,080 h)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SALARY_ROWS.map((annual) => (
                      <tr key={annual}>
                        <td>{usd(annual)}</td>
                        <td>{usd(annual / 12)}</td>
                        <td>{usd(annual / 26)}</td>
                        <td>{usd(annual / 52)}</td>
                        <td>{usd(annual / HOURS_PER_YEAR)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {idx === 1 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Salary</th>
                      <th>40 h/week</th>
                      <th>45 h/week</th>
                      <th>50 h/week</th>
                      <th>Hours to earn $1,000</th>
                    </tr>
                  </thead>
                  <tbody>
                    {HOURS_ROWS.map((salary) => (
                      <tr key={salary}>
                        <td>{usd(salary)}</td>
                        <td>{usd(salary / 2080)}</td>
                        <td>{usd(salary / 2340)}</td>
                        <td>{usd(salary / 2600)}</td>
                        <td>{(1000 / (salary / 2080)).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </article>
      ))}

      <article className="long-seo">
        <p className="kicker">{s.formulas.kicker}</p>
        <h2>{s.formulas.h2}</h2>
        <section>
          <p>{s.formulas.intro}</p>
          <ul className="checklist">
            {s.formulas.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {incomeCopy.state.tables.hourly.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOURLY_ROWS.map((rate) => (
                  <tr key={rate}>
                    <td>${rate.toFixed(2)}</td>
                    <td>{usd(rate * 40)}</td>
                    <td>{usd(rate * 80)}</td>
                    <td>{usd((rate * HOURS_PER_YEAR) / 12)}</td>
                    <td>{usd(rate * HOURS_PER_YEAR)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      {[s.overtime, s.bonus, s.contractor].map((section) => (
        <article className="long-seo" key={section.h2}>
          <p className="kicker">{section.kicker}</p>
          <h2>{section.h2}</h2>
          <section>
            {section.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </section>
        </article>
      ))}

      <article className="long-seo">
        <p className="kicker">{s.byState.kicker}</p>
        <h2>{s.byState.h2}</h2>
        <section>
          <p>{s.byState.intro}</p>
          <div className="tool-links">
            {s.byState.cards.map((card, i) => (
              <a href={CARD_HREFS[i]} key={card.title}>
                <b>{card.title}</b>
                <span>{card.desc} →</span>
              </a>
            ))}
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">{s.faq.kicker}</p>
        <h2>{s.faq.h2}</h2>
        <section>
          {s.faq.intro && <p>{s.faq.intro}</p>}
          {s.faq.items.map((item) => (
            <details key={item.q}>
              <summary>
                {item.q}
                <span>+</span>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED TOOLS</p>
        <h2>More Income Calculators</h2>
        <section>
          <div className="tool-links">
            <a href="/ytd-calculator"><b>YTD Calculator</b><span>Year-to-date pay to annual income →</span></a>
            <a href="/what-is-annual-income"><b>What Is Annual Income?</b><span>Gross vs net, and how to figure it →</span></a>
          </div>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
