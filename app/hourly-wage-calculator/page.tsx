import type { Metadata } from "next";
import HourlyWageCalculator from "../components/HourlyWageCalculator";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { calculatePaycheck } from "../lib/payroll";
import hourlyRaw from "../data/hourly-rates.json";
import salaryRaw from "../data/salary.json";

const YEAR = "2026";
const PATH = "/hourly-wage-calculator";
const CANONICAL = `https://www.paycheckscalculator.org${PATH}`;
const TITLE = `Hourly Wage Calculator ${YEAR}: Hourly to Salary & Back`;
const DESCRIPTION = `Free hourly wage calculator: convert an hourly wage to annual salary or a salary to hourly, with weekly, biweekly and monthly pay before and after tax.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website" },
};

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const hourlySlug = new Map((hourlyRaw as { rate: number; slug: string }[]).map(h => [h.rate, h.slug]));
const salarySlug = new Map((salaryRaw as { amount: number; slug: string }[]).map(s => [s.amount, s.slug]));

const FULL_TIME = 2080;
// Weekdays in 2026: 365 days starting on a Thursday = 52 weeks + 1 weekday.
const WEEKDAYS_2026 = 261;

const afterTax = (annual: number) =>
  calculatePaycheck({ grossAnnual: annual, frequency: "biweekly", status: "single", state: "TX" }).netAnnual;

const RATES = [15, 17, 18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 75];
const rateRows = RATES.map(rate => {
  const annual = rate * FULL_TIME;
  return { rate, annual, weekly: rate * 40, monthly: annual / 12, net: afterTax(annual) };
});

const SALARIES = [30000, 40000, 50000, 60000, 70000, 75000, 80000, 90000, 100000, 120000, 150000, 200000];
const salaryRows = SALARIES.map(s => ({ salary: s, at40: s / FULL_TIME, at37: s / (37.5 * 52), at35: s / (35 * 52) }));

const r25 = rateRows.find(r => r.rate === 25)!;
const r20 = rateRows.find(r => r.rate === 20)!;

const faqs = [
  {
    q: "How do I convert an hourly wage to an annual salary?",
    a: `Multiply the hourly wage by hours per week, then by 52. At 40 hours a week that is the wage × ${FULL_TIME.toLocaleString("en-US")}. For a quick estimate, double the hourly rate and add three zeros: $25 an hour is about $50,000; the exact figure is ${fmt.format(r25.annual)}.`,
  },
  {
    q: "How do I convert a salary to an hourly wage?",
    a: `Divide the annual salary by the hours you work in a year. For a 40-hour week that is salary ÷ ${FULL_TIME.toLocaleString("en-US")}, so ${fmt.format(60000)} works out to ${fmt2.format(60000 / FULL_TIME)} an hour. Halving the salary and dropping three zeros gives a quick estimate: $60,000 is about $30 an hour.`,
  },
  {
    q: "How much is $20 an hour annually?",
    a: `${fmt.format(r20.annual)} a year at 40 hours a week for 52 weeks, which is ${fmt.format(r20.weekly)} a week or ${fmt.format(r20.monthly)} a month before tax. After federal tax and FICA for a single filer in a state with no income tax, it is about ${fmt.format(r20.net)}.`,
  },
  {
    q: "How much is $25 an hour per year after taxes?",
    a: `${fmt.format(r25.annual)} gross, and about ${fmt.format(r25.net)} after federal income tax, Social Security and Medicare for a single filer in Texas or another no-income-tax state. In a state with income tax, expect another 2% to 6% less; pick your state in the calculator.`,
  },
  {
    q: "Is 2,080 hours a year right for a full-time job?",
    a: `It is the standard: 40 hours × 52 weeks. Most salaried jobs pay holidays and vacation, so the paid hours stay at 2,080 even though you work fewer. ${YEAR} has ${WEEKDAYS_2026} weekdays, or ${(WEEKDAYS_2026 * 8).toLocaleString("en-US")} hours, which is why some payroll systems use 2,088 in a year like this one.`,
  },
  {
    q: "How do I compare an hourly job with a salaried job?",
    a: "Convert both to the same unit, then adjust for what isn't in the number. Hourly jobs usually pay overtime at 1.5× over 40 hours and only pay for hours worked; salaried exempt jobs usually include paid time off but no overtime. Benefits such as health insurance and a 401(k) match can be worth 20% to 30% of pay.",
  },
  {
    q: "What if I don't work 52 weeks a year?",
    a: "Enter your paid weeks in the calculator. A teacher's aide paid for 40 weeks, or a contractor who takes six unpaid weeks off, earns proportionally less: $25 an hour for 46 weeks at 40 hours is $46,000 rather than $52,000.",
  },
];

export default function HourlyWageCalculatorPage() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Hourly Wage Calculator",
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
      { "@type": "ListItem", position: 2, name: "Hourly Wage Calculator", item: CANONICAL },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">HOURLY ↔ SALARY</div>
        <h1>Hourly Wage <em>Calculator</em></h1>
        <div className="hero-intro">
          <p>
            This hourly wage calculator turns an hourly wage into a yearly salary, or a salary into an hourly rate. Set
            your hours and paid weeks to see what you earn per day, week, paycheck, month and year, before and after{" "}
            {YEAR} taxes.
          </p>
        </div>
        <HourlyWageCalculator />
        <div className="hero-more">
          <p>
            This page converts pay between units. For a full paycheck with overtime, 401(k) and state-specific
            withholding, use the <a className="text-link" href="/hourly-paycheck-calculator">hourly paycheck calculator</a>.
          </p>
        </div>
        <div className="trust-row">
          <span>Hourly ↔ annual</span>
          <span>{YEAR} after-tax estimate</span>
          <span>Free to Use</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">THE FORMULAS</p>
        <h2>How to Convert Hourly Wage to Salary</h2>
        <section>
          <div className="table-wrap">
            <table>
              <thead><tr><th>To get</th><th>Formula</th><th>At $25/hour, 40 hours</th></tr></thead>
              <tbody>
                <tr><td>Weekly pay</td><td>Hourly wage × hours per week</td><td>{fmt2.format(25 * 40)}</td></tr>
                <tr><td>Biweekly pay</td><td>Weekly pay × 2</td><td>{fmt2.format(25 * 80)}</td></tr>
                <tr><td>Monthly pay</td><td>Annual salary ÷ 12</td><td>{fmt2.format(r25.monthly)}</td></tr>
                <tr><td>Annual salary</td><td>Hourly wage × hours per week × 52</td><td>{fmt2.format(r25.annual)}</td></tr>
                <tr><td>Hourly wage</td><td>Annual salary ÷ (hours per week × 52)</td><td>{fmt2.format(r25.annual / FULL_TIME)}</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            Don&apos;t get monthly pay by multiplying weekly pay by 4. A month averages 4.33 weeks, so ×4 understates it
            by about 8%. Divide the annual figure by 12 instead.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOURLY TO SALARY</p>
        <h2>Hourly Wage to Annual Salary Chart</h2>
        <section>
          <p>
            Full time, 40 hours a week for 52 weeks. The after-tax column is for a single filer in a state with no income
            tax; each rate links to its own paycheck breakdown by state.
          </p>
          <figure className="bracket-figure">
            <img
              src="/images/pay-tools/hourly-wage-to-salary.svg"
              alt={`Hourly wage calculator chart, hourly to annual salary: $15 an hour is ${fmt.format(15 * FULL_TIME)}, $25 an hour is ${fmt.format(25 * FULL_TIME)} and $50 an hour is ${fmt.format(50 * FULL_TIME)} a year at 40 hours a week`}
              width={880}
              height={390}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Gross annual salary and pay after federal tax and FICA, at 2,080 hours a year.</figcaption>
          </figure>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Hourly wage</th><th>Weekly</th><th>Monthly</th><th>Annual salary</th><th>Annual after tax</th></tr></thead>
              <tbody>
                {rateRows.map(row => {
                  const slug = hourlySlug.get(row.rate);
                  const label = `$${row.rate}/hour`;
                  return (
                    <tr key={row.rate}>
                      <td>{slug ? <a className="text-link" href={`/hourly/${slug}`}>{label}</a> : label}</td>
                      <td>{fmt.format(row.weekly)}</td>
                      <td>{fmt.format(row.monthly)}</td>
                      <td>{fmt.format(row.annual)}</td>
                      <td>{fmt.format(row.net)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">SALARY TO HOURLY</p>
        <h2>Annual Salary to Hourly Wage Chart</h2>
        <section>
          <p>
            Divide by 2,080 for a 40-hour week, 1,950 for 37.5 hours and 1,820 for 35 hours. Shorter weeks mean the same
            salary is worth more per hour.
          </p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Salary</th><th>40 hours/week</th><th>37.5 hours/week</th><th>35 hours/week</th></tr></thead>
              <tbody>
                {salaryRows.map(row => {
                  const slug = salarySlug.get(row.salary);
                  return (
                    <tr key={row.salary}>
                      <td>{slug ? <a className="text-link" href={`/salary/${slug}`}>{fmt.format(row.salary)}</a> : fmt.format(row.salary)}</td>
                      <td>{fmt2.format(row.at40)}</td>
                      <td>{fmt2.format(row.at37)}</td>
                      <td>{fmt2.format(row.at35)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHAT THE NUMBER LEAVES OUT</p>
        <h2>Hourly Wage vs Real Hourly Pay</h2>
        <section>
          <ul className="checklist">
            <li><strong>Overtime.</strong> Non-exempt hourly workers earn 1.5× for hours over 40 a week. Use the <a className="text-link" href="/overtime-calculator">overtime calculator</a> to add it, and see <a className="text-link" href="/no-tax-on-overtime">no tax on overtime</a> for the new deduction.</li>
            <li><strong>Unpaid time off.</strong> Hourly jobs often don&apos;t pay holidays. Ten unpaid days cut a 2,080-hour year to 2,000.</li>
            <li><strong>Taxes.</strong> Federal income tax, 7.65% FICA and state tax typically take 15% to 30% of gross pay. See the <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a> for the full gross-to-net breakdown.</li>
            <li><strong>Benefits.</strong> Employer health insurance, a 401(k) match and paid leave are not in the hourly wage but are part of total compensation.</li>
            <li><strong>Self-employment.</strong> A 1099 contractor pays both halves of FICA (15.3%). To match a W-2 wage, the contract rate needs to be noticeably higher; see the <a className="text-link" href="/self-employment-tax-calculator">self-employment tax calculator</a>.</li>
          </ul>
        </section>
      </article>

      <div className="faq" id="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>Hourly Wage Calculator FAQ</h2>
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
            The 40-hour week and time-and-a-half overtime rule are from the{" "}
            <a className="text-link" href="https://www.dol.gov/agencies/whd/overtime" target="_blank" rel="noopener noreferrer">U.S. Department of Labor&apos;s Fair Labor Standards Act overtime guidance</a>.
            After-tax figures use the {YEAR} percentage method in{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p15t" target="_blank" rel="noopener noreferrer">IRS Publication 15-T</a>{" "}
            and the 6.2% and 1.45% FICA rates in{" "}
            <a className="text-link" href="https://www.irs.gov/publications/p15" target="_blank" rel="noopener noreferrer">IRS Publication 15</a>.
            For what typical jobs pay by the hour, see the{" "}
            <a className="text-link" href="https://www.bls.gov/oes/" target="_blank" rel="noopener noreferrer">BLS Occupational Employment and Wage Statistics</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED TOOLS</p>
        <h3>More pay calculators</h3>
        <section>
          <div className="tool-links">
            <a href="/hourly-paycheck-calculator"><b>Hourly Paycheck Calculator</b><span>Take-home pay with overtime →</span></a>
            <a href="/take-home-pay-calculator"><b>Take-Home Pay Calculator</b><span>Gross to net, line by line →</span></a>
            <a href="/salary"><b>Salary After Tax</b><span>Net pay for every salary →</span></a>
            <a href="/what-is-annual-income"><b>What Is Annual Income?</b><span>Gross vs net, and how to figure it →</span></a>
            <a href="/ytd-calculator"><b>YTD Calculator</b><span>Year-to-date pay to annual income →</span></a>
            <a href="/overtime-calculator"><b>Overtime Calculator</b><span>Time and a half →</span></a>
            <a href="/"><b>Paycheck Calculator</b><span>Take-home pay after tax →</span></a>
          </div>
        </section>
        <div className="reviewer">
          <p><span className="reviewer-label">Reviewed by:</span> Paycheck Calculator Editorial Team</p>
          <p><small>After-tax figures use {YEAR} federal withholding and FICA rates</small></p>
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}
