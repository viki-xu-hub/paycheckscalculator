import type { ReactNode } from "react";
import PaycheckCalculator from "./PaycheckCalculator";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import type { HourlyData } from "../lib/seo/types";
import { hourlyMeta } from "../lib/seo/meta";
import { hourlyBreadcrumb } from "../lib/seo/breadcrumb";
import { calculatePaycheck } from "../lib/payroll";
import { locations } from "../lib/locations";
import {
  formatEmployment,
  hourlyPositionText,
  occupationsNearHourly,
  shareOfJobsBelow,
  wageFor,
  OES,
} from "../lib/seo/uniqueContent";

const SITE = "https://www.paycheckscalculator.org";
const fmt0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div style={{ overflowX: "auto", marginTop: 16 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #e0e7ef" }}>
            {head.map(h => <th key={h} style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600 }}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #e0e7ef", background: i % 2 === 0 ? "transparent" : "rgba(0,0,0,0.02)" }}>
              {row.map((cell, j) => <td key={j} style={{ padding: "8px 10px", fontVariantNumeric: "tabular-nums" }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Hourly27Page({ h }: { h: HourlyData }) {
  const meta = hourlyMeta(h);
  const annual = h.annualAt40h;
  const monthlyGross = Math.round(annual / 12);
  const biweeklyGross = h.rate * 80;
  const weeklyGross = h.rate * 40;
  const dailyGross = h.rate * 8;

  const weekly = calculatePaycheck({ grossAnnual: annual, frequency: "weekly", status: "single", state: "TX" });
  const biweekly = calculatePaycheck({ grossAnnual: annual, frequency: "biweekly", status: "single", state: "TX" });
  const semimonthly = calculatePaycheck({ grossAnnual: annual, frequency: "semimonthly", status: "single", state: "TX" });
  const monthly = calculatePaycheck({ grossAnnual: annual, frequency: "monthly", status: "single", state: "TX" });
  const annualNet = weekly.netAnnual;

  const periodRows = [
    { label: "Annual (2,080 hours)", gross: annual, fed: weekly.federal, ss: weekly.socialSecurity, med: weekly.medicare, net: annualNet },
    { label: "Monthly (12 checks)", gross: monthlyGross, fed: monthly.federal / 12, ss: monthly.socialSecurity / 12, med: monthly.medicare / 12, net: monthly.netAnnual / 12 },
    { label: "Semimonthly (24 checks)", gross: annual / 24, fed: semimonthly.federal / 24, ss: semimonthly.socialSecurity / 24, med: semimonthly.medicare / 24, net: semimonthly.netAnnual / 24 },
    { label: "Biweekly (26 checks)", gross: biweeklyGross, fed: biweekly.federal / 26, ss: biweekly.socialSecurity / 26, med: biweekly.medicare / 26, net: biweekly.netAnnual / 26 },
    { label: "Weekly (52 checks)", gross: weeklyGross, fed: weekly.federal / 52, ss: weekly.socialSecurity / 52, med: weekly.medicare / 52, net: weekly.netAnnual / 52 },
  ];

  const otRows = [1, 5, 10].map(hours => {
    const extraGross = h.rate * 1.5 * hours * 52;
    const withOt = calculatePaycheck({ grossAnnual: annual + extraGross, frequency: "biweekly", status: "single", state: "TX" });
    const extraNet = withOt.netAnnual - annualNet;
    return {
      hours,
      extraGross,
      extraNet,
      keep: (extraNet / extraGross) * 100,
      biweeklyGross: biweeklyGross + h.rate * 1.5 * hours * 2,
      biweeklyNet: withOt.netAnnual / 26,
    };
  });

  const stateComparison = locations
    .map(loc => {
      const r = calculatePaycheck({ grossAnnual: annual, frequency: "biweekly", status: "single", state: loc.short as import("../lib/payroll").SupportedState });
      return {
        name: loc.name,
        slug: loc.slug,
        abbr: loc.short,
        noTax: loc.noTax ?? false,
        netAnnual: Math.round(r.netAnnual),
        netBiweekly: Math.round(r.netAnnual / 26),
        stateTax: Math.round(r.stateIncomeTax + r.statePayrollPremiums),
        effectiveRate: Math.round((1 - r.netAnnual / annual) * 1000) / 10,
      };
    })
    .sort((a, b) => b.netAnnual - a.netAnnual);
  const bestState = stateComparison[0];
  const worstState = stateComparison[stateComparison.length - 1];
  const bestFive = stateComparison.slice(0, 5);
  const worstFive = stateComparison.slice(-5).reverse();

  const jobs = occupationsNearHourly(h.rate, [h.rate - 1, h.rate + 1], 6);
  const position = hourlyPositionText(h.rate);
  const share = shareOfJobsBelow("medianHourly", h.rate);

  const compare = [25, 26, 27, 28].map(rate => {
    const r = calculatePaycheck({ grossAnnual: rate * 2080, frequency: "biweekly", status: "single", state: "TX" });
    return {
      rate,
      annual: rate * 2080,
      monthly: Math.round((rate * 2080) / 12),
      biweekly: rate * 80,
      netAnnual: Math.round(r.netAnnual),
      netBiweekly: r.netAnnual / 26,
    };
  });
  const me = compare.find(r => r.rate === 27)!;

  const faqs = [
    {
      q: "How much is $27 an hour a year?",
      a: "$27 an hour is $56,160 a year before taxes at 40 hours a week for 52 weeks (2,080 hours). At 35 hours a week it is $49,140 a year. Your take-home is lower after federal income tax, Social Security, Medicare and state tax.",
    },
    {
      q: "How much is $27 an hour after taxes?",
      a: "In Texas, a single filer with a standard W-4 takes home about $47,304.56 a year, or $3,942.05 a month and $1,819.41 per biweekly check. California is about $44,856.14 a year after state income tax and SDI; New York City is about $42,725 a year after state, city and PFL.",
    },
    {
      q: "How much is $27 an hour biweekly?",
      a: "Eighty hours at $27 an hour is $2,160 gross per biweekly check. In Texas the net is about $1,819.41; in California it is about $1,725.24 after state income tax and SDI. Twenty-six checks of $2,160 make the $56,160 annual salary.",
    },
    {
      q: "How much is $27 an hour monthly?",
      a: "At 40 hours a week, $27 an hour is $4,680 a month gross (2,080 hours × $27 ÷ 12). The Texas net is about $3,942.05; California is about $3,738.01. A monthly figure is not two biweekly checks: you get 26 checks a year, so two months carry three.",
    },
    {
      q: "How much is $27 an hour weekly?",
      a: "Forty hours at $27 an hour is $1,080 a week gross, about $909.70 after federal tax, Social Security and Medicare in Texas. That is $216 a day on an eight-hour day.",
    },
    {
      q: "Is $27 an hour a good wage?",
      a: "It is above the national median of $24.51 an hour across all U.S. jobs, and about 56% of employment is in occupations whose median wage is below $27. Whether it is enough depends on where you live: the same $56,160 takes home $47,305 in Texas and $42,725 in New York City.",
    },
    {
      q: "How much overtime does $27 an hour pay?",
      a: "Time and a half is $40.50 an hour and double time is $54. Five overtime hours a week add $10,530 a year in gross pay, about $8,441.85 after tax in Texas; ten overtime hours a week add $21,060 gross and about $15,849.71 net.",
    },
    {
      q: "Is $27 an hour $56,000 a year?",
      a: "It is $56,160 at 40 hours a week for 52 weeks, which is the number to use in a budget. A $56,000 salary is $26.92 an hour on the same 2,080-hour year, so $27 and $56,000 describe nearly the same job.",
    },
    {
      q: "How does $27 an hour compare with $25 and $28?",
      a: "Each $1 an hour is $2,080 a year gross. Moving from $25 to $27 adds $4,160 gross and about $3,342.56 after tax in Texas, or $128.56 per biweekly check. Moving from $27 to $28 adds $2,080 gross and about $1,671.28 net, or $64.28 per check.",
    },
    {
      q: "What salary is $27 an hour?",
      a: "$27 an hour is a $56,160 annual salary at 2,080 hours. Divide any hourly rate by 2,080 to get the annual figure, or multiply the annual salary by 2,080 to go back. The same $27 is $49,140 at 35 hours a week.",
    },
  ];

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: meta.h1,
    url: meta.canonical,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: meta.description,
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: meta.h1,
    url: meta.canonical,
    dateModified: "2026-11-30",
    datePublished: "2026-08-07",
    about: "$27 an hour is how much a year: annual, monthly, biweekly and weekly gross and after-tax pay in 2026.",
  };
  const breadcrumbSchema = hourlyBreadcrumb(h.label, h.slug);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteHeader />

      <section className="hero">
        <div className="eyebrow">$27 AN HOUR · 2026 AFTER-TAX PAY</div>
        <h1>{meta.h1}</h1>
        <div className="hero-intro">
          <p>
            $27 an hour is <strong>{fmt0.format(annual)} a year</strong> before taxes at 40 hours a week for 52 weeks. That
            is {fmt0.format(monthlyGross)} a month, {fmt0.format(biweeklyGross)} every two weeks, or{" "}
            {fmt0.format(weeklyGross)} a week in gross pay. After federal tax, Social Security and Medicare, a single filer
            in Texas keeps about <strong>{fmt0.format(annualNet)}</strong>.
          </p>
        </div>
        <PaycheckCalculator defaultState="TX" navigateOnStateChange hourly defaultHourlyRate={h.rate} defaultOvertime={0} headingSuffix=" at $27 an hour" />
        <div className="hero-more">
          <p>
            Your own number depends on your state, filing status and deductions. In California, $27 an hour is about{" "}
            {fmt0.format(44856)} after state income tax and SDI; in New York City it is about {fmt0.format(42725)} after
            state, city and PFL.
          </p>
        </div>
        <div className="trust-row">
          <span>2026 IRS Method</span>
          <span>All 50 States</span>
          <span>Free to Use</span>
        </div>
      </section>

      <article className="long-seo">
        <p className="kicker">THE FOUR CONVERSIONS</p>
        <h2>$27 an Hour Is How Much a Year, a Month, Biweekly and a Week?</h2>
        <section>
          <p>
            The conversion from an hourly rate to a salary is the same at every rate: multiply by the hours you work in a
            year. A full-time year is 40 hours × 52 weeks = 2,080 hours, so $27 × 2,080 = <strong>$56,160</strong>. The
            other three numbers come from dividing that annual figure: by 12 for a month, by 26 for a biweekly check, and
            by 52 for a week.
          </p>
          <ul className="checklist">
            <li><strong>Annual (2,080 hours):</strong> {fmt0.format(annual)} gross; {fmt0.format(annualNet)} after tax in Texas</li>
            <li><strong>Monthly:</strong> {fmt0.format(monthlyGross)} gross; {fmt2.format(monthly.netAnnual / 12)} after tax in Texas</li>
            <li><strong>Biweekly (80 hours):</strong> {fmt0.format(biweeklyGross)} gross; {fmt2.format(biweekly.netAnnual / 26)} after tax in Texas</li>
            <li><strong>Weekly (40 hours):</strong> {fmt0.format(weeklyGross)} gross; {fmt2.format(weekly.netAnnual / 52)} after tax in Texas</li>
            <li><strong>Daily (8 hours):</strong> {fmt0.format(dailyGross)} gross before tax</li>
          </ul>
          <p>
            Here is the same $56,160 split across every common pay period, with the federal, Social Security and Medicare
            lines shown separately. The annual row is the total; the other rows are one check on that schedule.
          </p>
          <Table
            head={["Pay period", "Gross", "Federal", "Social Security", "Medicare", "Take-home (TX)"]}
            rows={periodRows.map(row => [
              row.label,
              fmt2.format(row.gross),
              fmt2.format(row.fed),
              fmt2.format(row.ss),
              fmt2.format(row.med),
              fmt2.format(row.net),
            ])}
          />
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 13, marginTop: 12 }}>
            Single filer, standard W-4, Texas (no state income tax), no pre-tax deductions, 2026 withholding tables.
            Per-check figures are rounded; the annual row uses the unrounded withholding totals.
          </p>
        </section>
        <section>
          <h3>Why the monthly figure is not two biweekly checks</h3>
          <p>
            A biweekly year has 26 checks, not 24, so two checks do not equal a month. Two checks are{" "}
            {fmt2.format(biweeklyGross * 2)} gross; the monthly average is {fmt2.format(monthlyGross)}. The gap is the same
            8.3% that separates a biweekly check from a semimonthly one. To budget from a biweekly check, multiply by 26
            and divide by 12 — do not double it.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">OVERTIME AND BIWEEKLY PAY</p>
        <h2>Overtime at $27 an Hour and How It Lands on a Biweekly Check</h2>
        <section>
          <p>
            Non-exempt hourly employees earn time and a half after 40 hours in a workweek under the FLSA, so overtime at
            $27 an hour pays <strong>$40.50</strong>. Double time, where a state or contract requires it, is{" "}
            <strong>$54</strong>. Overtime is figured per workweek, not per pay period: five hours over 40 in a week is
            five overtime hours, even if the next week is short.
          </p>
          <p>
            The algorithm for a biweekly check is: regular hours (up to 80) at $27, plus overtime hours at $40.50. A
            worker who puts in 5 overtime hours every week gets 80 regular hours and 10 overtime hours in each biweekly
            period, for {fmt2.format(otRows[1].biweeklyGross)} gross. The table below shows what 1, 5 and 10 overtime hours
            a week add over a year, and what the tax leaves.
          </p>
          <Table
            head={["Overtime hours/week", "Extra gross/year", "Extra net/year (TX)", "You keep", "Biweekly gross", "Biweekly net (TX)"]}
            rows={otRows.map(row => [
              String(row.hours),
              fmt0.format(row.extraGross),
              fmt0.format(row.extraNet),
              `${row.keep.toFixed(1)}%`,
              fmt2.format(row.biweeklyGross),
              fmt2.format(row.biweeklyNet),
            ])}
          />
          <p>
            Overtime is withheld like ordinary wages, not at a special rate. Because it stacks on top of the base salary,
            some of it is withheld at the next federal bracket: the first overtime dollars keep about 80% in Texas, while
            10 overtime hours a week drop to about 75%. The{" "}
            <a href="/no-tax-on-overtime">no tax on overtime deduction</a> is claimed on your return, not on your paycheck,
            so it does not change the withholding shown here.
          </p>
          <p>
            On a semimonthly schedule the same $27 an hour is harder to predict. A semimonthly period holds 10, 11 or 12
            workdays, so the hours per check swing between 80 and 96 and the gross between {fmt0.format(2160)} and{" "}
            {fmt0.format(2592)}. A workweek that straddles two periods usually has its overtime paid on the later check.
            That is why hourly and non-exempt staff are more often paid biweekly: a biweekly period is exactly two
            workweeks, so the overtime calculation is clean. Use the <a href="/overtime-calculator">overtime calculator</a>{" "}
            for a specific week.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">$25 VS $27 VS $28</p>
        <h2>How $27 an Hour Compares With $25 and $28 an Hour</h2>
        <section>
          <p>
            Each $1 an hour is $2,080 a year at 2,080 hours, so the gaps between neighboring rates are easy to compare.
            The table shows the gross and after-tax difference for a single filer in Texas. A raise from $25 to $27 is
            $2 an hour, or $4,160 a year gross; after federal tax, Social Security and Medicare it is about{" "}
            {fmt0.format(me.netAnnual - compare[0].netAnnual)} more.
          </p>
          <Table
            head={["Rate", "Annual gross", "Monthly gross", "Biweekly gross", "Annual net (TX)", "Biweekly net (TX)", "vs $27 net/year"]}
            rows={compare.map(row => {
              const diff = row.netAnnual - me.netAnnual;
              return [
                <a key={row.rate} href={`/hourly/${row.rate}-paycheck-calculator`}>${row.rate} an hour</a>,
                fmt0.format(row.annual),
                fmt0.format(row.monthly),
                fmt0.format(row.biweekly),
                fmt0.format(row.netAnnual),
                fmt2.format(row.netBiweekly),
                diff === 0 ? "—" : `${diff > 0 ? "+" : "−"}${fmt0.format(Math.abs(diff))}`,
              ];
            })}
          />
          <p>
            The step from $27 to $28 is worth about {fmt0.format(compare[3].netAnnual - me.netAnnual)} a year after tax,
            or {fmt2.format(compare[3].netBiweekly - me.netBiweekly)} per biweekly check. The step down to $26 costs about
            the same. If you are comparing offers, compare the annual figures first and then the per-check figures on the
            schedule you will actually be paid on.
          </p>
          <p>
            The neighboring pages go deeper on each rate:{" "}
            <a href="/hourly/26-paycheck-calculator">$26 an hour after taxes</a>,{" "}
            <a href="/hourly/28-paycheck-calculator">$28 an hour after taxes</a>, and{" "}
            <a href="/hourly/25-paycheck-calculator">$25 an hour after taxes</a>. For the annual view, see{" "}
            <a href="/salary/56000-after-tax-calculator">$56,000 a year after tax</a>.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHERE $27 SITS</p>
        <h2>Is $27 an Hour a Good Wage in 2026?</h2>
        <section>
          <p>
            $27 an hour is above the national median of {fmt2.format(OES.medianHourly)} across all U.S. jobs, and about{" "}
            {share}% of employment is in occupations whose median wage is below $27. It is below the top quarter of wages,
            which starts at {fmt2.format(OES.p75Hourly)} an hour. In other words, it is a solid middle-wage rate: more than
            half of U.S. workers earn less, and roughly one in four earns more.
          </p>
          <h3>{position.heading}</h3>
          <p>{position.body}</p>
          <p>
            These occupations have a national median wage closest to $27 an hour, according to the BLS Occupational
            Employment and Wage Statistics survey ({OES.release}).
          </p>
          <Table
            head={["Occupation", "Median hourly", "Median annual", "U.S. jobs"]}
            rows={jobs.jobs.map(job => [
              job.title,
              fmt2.format(wageFor(job, jobs.basis, "hourly")),
              fmt0.format(wageFor(job, jobs.basis, "annual")),
              formatEmployment(job.employment),
            ])}
          />
          <p style={{ color: "#8595a5", fontSize: 12, marginTop: 10 }}>
            Source: <a href={OES.sourceUrl} rel="noopener">BLS OEWS national estimates, {OES.release}</a>. Annual figures
            assume 2,080 hours.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BUDGETING</p>
        <h2>What $27 an Hour Buys: A Monthly Budget</h2>
        <section>
          <p>
            On a 40-hour week in Texas, $27 an hour nets about {fmt2.format(monthly.netAnnual / 12)} a month. The 50/30/20
            rule puts half toward needs, 30% toward wants and 20% toward savings and debt:{" "}
            {fmt2.format((monthly.netAnnual / 12) * 0.5)} for needs, {fmt2.format((monthly.netAnnual / 12) * 0.3)} for
            wants and {fmt2.format((monthly.netAnnual / 12) * 0.2)} for savings. The 30% rent rule gives a rent ceiling of
            about {fmt2.format((monthly.netAnnual / 12) * 0.3)}.
          </p>
          <p>
            In a high-tax city the same $27 buys less. New York City nets about {fmt2.format(42725 / 12)} a month, roughly{" "}
            {fmt2.format(42725 / 12 - monthly.netAnnual / 12)} less than Texas, and California nets about{" "}
            {fmt2.format(44856 / 12)}. The rent ceiling moves with the net, not the gross.
          </p>
          <p>
            Three months of expenses at the Texas net is about {fmt0.format((monthly.netAnnual / 12) * 3)}. If your
            employer pays biweekly, remember the two three-paycheck months: they are the easiest way to fund that cushion
            without changing the monthly budget.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">TAKE-HOME BY STATE</p>
        <h2>$27 an Hour After Taxes: Best and Worst States</h2>
        <section>
          <p>
            At $56,160 gross, the same $27 an hour ranges from {fmt0.format(bestState.netAnnual)} a year in{" "}
            {bestState.name} to {fmt0.format(worstState.netAnnual)} in {worstState.name} — a spread of{" "}
            {fmt0.format(bestState.netAnnual - worstState.netAnnual)}, or about{" "}
            {fmt0.format((bestState.netAnnual - worstState.netAnnual) / 26)} per biweekly check. The five highest and five
            lowest are below; the calculator above has all 50 states, DC and New York City.
          </p>
          <Table
            head={["State", "Annual net", "Biweekly net", "State tax + premiums", "Effective rate"]}
            rows={[...bestFive, ...worstFive].map(st => [
              <a key={st.abbr} href={`/${st.slug}`}>{st.name}</a>,
              fmt0.format(st.netAnnual),
              fmt0.format(st.netBiweekly),
              st.stateTax === 0 ? "$0" : fmt0.format(st.stateTax),
              `${st.effectiveRate}%`,
            ])}
          />
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 13, marginTop: 12 }}>
            Single filer, standard W-4, biweekly pay, no pre-tax deductions, 2026 federal and state withholding. Sorted by
            annual net; the table shows the top five and bottom five of {stateComparison.length} locations.
          </p>
          <p>
            Compare your own state on the <a href="/take-home-pay-by-state">take-home pay by state</a> page, or open the{" "}
            <a href="/hourly-paycheck-calculator">hourly paycheck calculator</a> to add overtime, a 401(k) or a different
            filing status.
          </p>
        </section>
      </article>

      <div className="faq">
        <p className="kicker" style={{ textAlign: "center" }}>FREQUENTLY ASKED QUESTIONS</p>
        <h2>$27 an Hour — Frequently Asked Questions</h2>
        {faqs.map((f, i) => (
          <details key={i}>
            <summary>{f.q}<span>+</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>

      <article className="long-seo">
        <p className="kicker">RELATED CALCULATORS</p>
        <h2>More Paycheck Math at $27 an Hour</h2>
        <section>
          <div className="tool-links">
            <a href="/hourly/26-paycheck-calculator"><b>$26 an Hour Is How Much a Year?</b><span>One dollar less: $54,080 gross, $45,633 after tax in Texas →</span></a>
            <a href="/hourly/28-paycheck-calculator"><b>$28 an Hour Is How Much a Year?</b><span>One dollar more: $58,240 gross, $48,976 after tax in Texas →</span></a>
            <a href="/salary/56000-after-tax-calculator"><b>$56,000 a Year After Tax</b><span>The annual view of $27 an hour, by state →</span></a>
            <a href="/biweekly-paycheck-calculator"><b>Biweekly Paycheck Calculator</b><span>Take-home on 26 checks a year →</span></a>
            <a href="/biweekly-pay"><b>Biweekly Pay Chart 2026–27</b><span>Every pay date and three-check month →</span></a>
            <a href="/overtime-calculator"><b>Overtime Calculator</b><span>Time and a half at any rate and hours →</span></a>
            <a href="/hourly-paycheck-calculator"><b>Hourly Paycheck Calculator</b><span>Any rate, hours and overtime →</span></a>
          </div>
        </section>
      </article>

      <div className="seo-disclaimer" style={{ maxWidth: 920, margin: "0 auto 40px" }}>
        <p>
          <strong>Disclaimer:</strong> Estimates only — your employer&rsquo;s payroll system, W-4 elections and local taxes
          will change the exact figures.
        </p>
      </div>

      <SiteFooter />
    </main>
  );
}
