import type { Metadata } from "next";
import statesData from "../data/states.json";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import NoTaxOvertimeCalculator from "../components/NoTaxOvertimeCalculator";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";
import {
  OT_DEDUCTION_CAP,
  OT_PHASEOUT_START,
  OT_PHASEOUT_PER_1000,
  otDeductionFor,
  otPhaseoutEnd,
} from "../lib/overtimeDeduction";
import { estimateOvertime } from "../lib/overtimeCalculator";
import { ordinaryTax, statusByKey } from "../lib/qualifiedDividends";

const m0 = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const pct1 = (n: number) => (n * 100).toFixed(1) + "%";

type StateRow = { name: string; abbr: string; hasStateTax: boolean };

const STATE_OPTIONS = (statesData as StateRow[])
  .filter((s) => s.abbr !== "NYC")
  .map((s) => ({ value: s.abbr, label: s.name, noTax: !s.hasStateTax }))
  .sort((a, b) => a.label.localeCompare(b.label));

const EXAMPLE_RATES = [18, 25, 32, 45];

const EXAMPLES = EXAMPLE_RATES.map((rate) => ({
  ...estimateOvertime({
    mode: "hourly",
    annualSalary: 0,
    hourlyRate: rate,
    weeklyOtHours: 8,
    multiplier: 1.5,
    otherIncome: 0,
    status: "single",
  }),
}));

const AMOUNT_ROWS = [2500, 5000, 7500, 10000, 12500, 15000].map((premium) => {
  const magi = 70000;
  const fed = statusByKey.single;
  const d = otDeductionFor(premium, magi, "single");
  const taxable = Math.max(0, magi - fed.standardDeduction);
  const saved =
    ordinaryTax(taxable, fed) - ordinaryTax(Math.max(0, taxable - d.deduction), fed);
  return { premium, deduction: d.deduction, saved };
});

const PHASEOUT_ROWS = [150000, 175000, 200000, 225000, 250000, 275000].map((magi) => {
  const over = Math.max(0, magi - OT_PHASEOUT_START.single);
  const cut = Math.min(OT_DEDUCTION_CAP.single, Math.floor(over / 1000) * OT_PHASEOUT_PER_1000);
  return { magi, over, cut, left: OT_DEDUCTION_CAP.single - cut };
});

const SEO: StandaloneSeo = {
  slug: "no-tax-on-overtime-calculator",
  title: "No Tax on Overtime Calculator 2026–2028 — See Your Savings",
  description:
    "Enter your pay, weekly overtime hours and filing status to see how much overtime premium the federal deduction covers and what it saves in federal income tax for 2026–2028.",
  crumb: "No Tax on Overtime Calculator",
  appName: "No Tax on Overtime Calculator",
  faqs: [
    {
      q: "How much can the no tax on overtime deduction save me?",
      a: "It depends on your marginal rate and how much qualified premium you earn. Take $6,000 of premium in the 22% bracket: the deduction cuts federal taxable income by $6,000, which is about $1,320 of federal income tax. At 12% it is about $720, at 24% about $1,440. Social Security and Medicare are unaffected.",
    },
    {
      q: "Is overtime tax-free under this rule?",
      a: "No. The rule is a federal income tax deduction, not an exemption. Social Security at 6.2% and Medicare at 1.45% are still withheld from every overtime dollar, most states still tax the overtime, and any premium above the cap is taxed normally. What changes is the income tax on the premium portion, claimed on your return.",
    },
    {
      q: "What is the income limit for the overtime deduction?",
      a: "The deduction starts shrinking once modified AGI passes $150,000, or $300,000 on a joint return. It falls by $100 for every $1,000 above the threshold, reaching zero at $275,000 for single filers and $550,000 for joint filers.",
    },
    {
      q: "Does no tax on overtime apply to everyone?",
      a: "No. You must be a non-exempt employee with FLSA-required overtime, have a Social Security number valid for employment, and have the compensation reported on a Form W-2, Form 1099 or similar statement. Overtime owed only under a union contract, a state daily-overtime law or an employer policy does not qualify. You do not have to itemize.",
    },
    {
      q: "Do federal employees qualify for the overtime deduction?",
      a: "Many do, but only for overtime the FLSA requires. Most federal employees are FLSA-covered, and that overtime can qualify. Overtime paid under Title 5 authorities, a collective bargaining agreement or an agency policy alone is not FLSA overtime, so it generally does not count.",
    },
    {
      q: "Does double time count toward the deduction?",
      a: "Only up to the FLSA premium. The statute covers the premium the FLSA requires, which is half the regular rate for hours over 40. If an employer pays double time, the extra half above the FLSA premium is generally treated as non-qualifying, so the calculator reports it separately.",
    },
    {
      q: "Do airline pilots and flight attendants qualify?",
      a: "Generally no. Airline and railroad employees are covered by the Railway Labor Act rather than the FLSA, and the deduction is limited to FLSA-required overtime. Some ground and support roles are FLSA-covered, so check your classification and the current IRS guidance before assuming either way.",
    },
    {
      q: "Does no tax on overtime apply in California or Texas?",
      a: "It is a federal deduction, so it applies the same way in every state. Texas has no state income tax on wages, so the federal saving is the whole benefit there. California starts from federal AGI rather than federal taxable income, so the new federal deductions do not flow through automatically, and California still taxes overtime as ordinary wages.",
    },
    {
      q: "Do I need to itemize to claim it?",
      a: "No. The overtime deduction is available whether you itemize or take the standard deduction. It is reported on Schedule 1-A of the return, separately from Schedule A.",
    },
    {
      q: "Will no tax on overtime continue in 2027?",
      a: "Yes. The provision covers tax years 2025 through 2028, so 2027 is fully inside the window. It is not permanent: as of November 2026 no extension beyond 2028 has been enacted, and unless Congress acts the 2029 tax year returns to the old rules.",
    },
    {
      q: "Why did my paycheck not go up?",
      a: "Because the deduction works through the annual return, not payroll. Employers keep withholding federal income tax, Social Security and Medicare from overtime as before. The benefit arrives when you file as a smaller balance due or a larger refund. The IRS gave transition relief for 2025 while employers updated W-2 reporting.",
    },
    {
      q: "What happens if my overtime is above the cap?",
      a: "The excess is taxed like any other wage. Only $12,500 of qualified premium is deductible for a single filer and $25,000 for a joint return, before the income phase-out. At a $30 regular rate, reaching the single cap takes roughly 833 overtime hours in a year.",
    },
    {
      q: "How do I claim the overtime deduction on my return?",
      a: "Your employer reports qualified overtime compensation separately on your W-2, often in Box 14 labeled OT; from tax year 2026 that reporting is required. You carry the figure to Schedule 1-A, where the overtime, tips, car loan interest and senior deductions are claimed. Keep your pay stubs so the W-2 figure can be checked.",
    },
  ],
};

export const metadata: Metadata = standaloneMetadata(SEO);

export default function NoTaxOnOvertimeCalculatorPage() {
  const schemas = standaloneSchemas(SEO);
  return (
    <main>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}

      <SiteHeader />

      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <span>No Tax on Overtime Calculator</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">OBBBA OVERTIME DEDUCTION · TAX YEARS 2025–2028</div>
        <h1>No Tax on Overtime Calculator</h1>
        <p className="hero-copy">
          This <strong>no tax on overtime calculator</strong> turns your pay, overtime hours and filing status
          into the number that matters: how much of the overtime premium the federal deduction covers, and
          what it saves you in federal income tax for 2026, 2027 or 2028. It is a deduction, not an
          exemption — Social Security, Medicare and most state income taxes are untouched.
        </p>
        <p style={{ fontSize: 12, color: "#7a8a98", marginTop: 8 }}>
          Last updated November 30, 2026 · Rules: P.L. 119-21, the One Big Beautiful Bill Act · Tax years
          2025–2028
        </p>
      </section>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 20px 40px" }}>
        <NoTaxOvertimeCalculator states={STATE_OPTIONS} />
      </div>

      <article className="long-seo">
        <p className="kicker">THE MATH</p>
        <h2>How the No Tax on Overtime Calculator Works</h2>
        <section>
          <p>
            The calculator starts from your regular rate. If you enter an annual salary it divides by 2,080
            hours — 40 hours a week for 52 weeks. If you enter an hourly rate it uses that directly. Weekly
            overtime hours are multiplied by 52 to get the annual figure, then by the rate and the multiplier
            to get overtime pay. Because it starts from pay and hours, it doubles as an overtime tax
            calculator: the output is the federal tax on the overtime, not just the overtime pay itself.
          </p>
          <p>
            The deduction does not apply to all of that overtime pay. It applies to the{" "}
            <strong>overtime premium</strong> — the half of the regular rate that the Fair Labor Standards Act
            requires on top of straight time. The formula is:
          </p>
          <div className="table-wrap wrap">
            <table>
              <tbody>
                <tr>
                  <td>Qualified premium</td>
                  <td>0.5 × regular rate × annual overtime hours</td>
                </tr>
                <tr>
                  <td>Deduction</td>
                  <td>Lesser of the premium and the cap left after the income phase-out</td>
                </tr>
                <tr>
                  <td>Federal income tax saved</td>
                  <td>Tax on taxable income before the deduction minus tax after it</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Here is what that produces for a single filer with no other income, working 8 overtime hours a
            week at time and a half. The tax saved is the difference the deduction makes at that income, not
            the size of the deduction itself.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Regular rate</th>
                  <th>Overtime pay</th>
                  <th>Qualified premium</th>
                  <th>Deduction</th>
                  <th>Federal tax saved</th>
                </tr>
              </thead>
              <tbody>
                {EXAMPLES.map((e) => (
                  <tr key={e.rate}>
                    <td>{m0(e.rate)}/hr</td>
                    <td>{m0(e.otPay)}</td>
                    <td>{m0(e.qualifiedPremium)}</td>
                    <td>{m0(e.deduction)}</td>
                    <td><strong>{m0(e.saved)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Read the last two columns together. Deducting the premium removes it from taxable income; the tax
            saved is that amount times your marginal rate, which is why the saving is smaller than the
            deduction. At a $25 rate the calculator finds about {m0(EXAMPLES[1].deduction)} of deduction and
            roughly {m0(EXAMPLES[1].saved)} of federal income tax — around{" "}
            {pct1(EXAMPLES[1].savedShareOfOt)} of the overtime pay.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE LIMITS</p>
        <h2>The $12,500 Cap and the Income Phase-Out</h2>
        <section>
          <p>
            Two limits sit between the formula and your refund. The first is the cap:{" "}
            <strong>{m0(OT_DEDUCTION_CAP.single)}</strong> of qualified premium for a single filer,{" "}
            <strong>{m0(OT_DEDUCTION_CAP.married)}</strong> for a joint return. The second is the phase-out.
            Above {m0(OT_PHASEOUT_START.single)} of modified AGI ({m0(OT_PHASEOUT_START.married)} joint), the
            cap falls by {OT_PHASEOUT_PER_1000} for every $1,000 of income, hitting zero at{" "}
            {m0(otPhaseoutEnd("single"))} single and {m0(otPhaseoutEnd("married"))} joint.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Modified AGI (single)</th>
                  <th>Over the threshold</th>
                  <th>Cap removed</th>
                  <th>Maximum deduction left</th>
                </tr>
              </thead>
              <tbody>
                {PHASEOUT_ROWS.map((row) => (
                  <tr key={row.magi} className={row.left === 0 ? "rate-total" : undefined}>
                    <td>{m0(row.magi)}</td>
                    <td>{m0(row.over)}</td>
                    <td>{row.cut === 0 ? "—" : "− " + m0(row.cut)}</td>
                    <td>{row.left === 0 ? <strong>$0</strong> : m0(row.left)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The trap is that modified AGI includes the overtime itself. A year of heavy overtime can lift you
            into the phase-out range, so the last few thousand dollars of premium add less to the deduction
            than the first few thousand did. The calculator handles this automatically because it computes AGI
            from your base pay plus overtime plus any other household income you enter.
          </p>
          <p>
            Joint filers get the larger {m0(OT_DEDUCTION_CAP.married)} cap and the {m0(OT_PHASEOUT_START.married)}{" "}
            threshold, but the same arithmetic: the maximum deduction falls to {m0(12500)} at $425,000 of
            modified AGI and to zero at {m0(otPhaseoutEnd("married"))}.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">AMOUNTS</p>
        <h2>What $2,500 to $15,000 of Overtime Premium Is Worth</h2>
        <section>
          <p>
            The cap only binds at the top of the range. This table holds modified AGI at $70,000 for
            a single filer — below the {m0(OT_PHASEOUT_START.single)} phase-out — and varies the
            qualified premium. The tax saved is the deduction times the marginal rate that applies at
            that income.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Qualified premium</th>
                  <th>Deduction</th>
                  <th>Federal tax saved</th>
                  <th>Share of premium</th>
                </tr>
              </thead>
              <tbody>
                {AMOUNT_ROWS.map((row) => (
                  <tr key={row.premium} className={row.premium > OT_DEDUCTION_CAP.single ? "rate-total" : undefined}>
                    <td>{m0(row.premium)}</td>
                    <td>{m0(row.deduction)}</td>
                    <td><strong>{m0(row.saved)}</strong></td>
                    <td>{pct1(row.premium > 0 ? row.saved / row.premium : 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            At {m0(15000)} of premium the deduction stops at {m0(OT_DEDUCTION_CAP.single)}; the last{" "}
            {m0(2500)} is taxed normally. The same limit applies at $20,000 or $30,000 of premium —
            the cap, not the total, sets the benefit. If your income is near the phase-out, the
            deduction at every premium level shrinks too, which is why the calculator asks for your
            pay rather than only your overtime.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE MISUNDERSTANDING</p>
        <h2>It Is a Deduction, Not an Exemption</h2>
        <section>
          <p>
            The phrase &ldquo;no tax on overtime&rdquo; sounds absolute. The statute is not. Four limits turn it
            into a modest, targeted break, and each one catches people out:
          </p>
          <ul className="checklist">
            <li><strong>Only the premium counts</strong> — the extra half in time and a half, not the whole overtime payment</li>
            <li><strong>Only federal income tax</strong> — Social Security and Medicare still come out, and most states still tax the overtime</li>
            <li><strong>Capped and phased out</strong> — {m0(OT_DEDUCTION_CAP.single)} single, {m0(OT_DEDUCTION_CAP.married)} joint, shrinking above {m0(OT_PHASEOUT_START.single)} of modified AGI</li>
            <li><strong>Claimed on the return</strong> — not applied to payroll, so nothing changes in your weekly deposit</li>
          </ul>
          <p>
            Put numbers on it. Someone paid $30 an hour who works 200 overtime hours earns $9,000 of overtime
            pay, of which $3,000 is premium. If they are in the 22% bracket, the deduction saves about $660 in
            federal income tax — real money, but not $9,000 and not zero tax. On the same $9,000, Social
            Security and Medicare take about $689, and the state may take more.
          </p>
          <h3>Why your paycheck did not change</h3>
          <p>
            Payroll systems withhold tax from overtime exactly as before. There was no new exemption code for
            employers to apply during the year, and the IRS built the relief into the annual return through
            Schedule 1-A. That is why the benefit shows up as a smaller balance due or a larger refund, and why
            people who expected bigger weekly checks concluded the law had not taken effect. It had; they were
            looking in the wrong place.
          </p>
          <h3>What your state does is separate</h3>
          <p>
            Nine states levy no income tax on wages — Alaska, Florida, Nevada, New Hampshire, South Dakota,
            Tennessee, Texas, Washington and Wyoming — so for workers there the federal figure is the whole
            benefit. Everywhere else, state treatment is a separate question. States that start from federal
            taxable income may pick the deduction up automatically; states that start from federal AGI, as
            California does, generally do not. California also still taxes overtime as ordinary wages. Check
            your state&apos;s guidance rather than assuming the federal break flows through.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">ELIGIBILITY</p>
        <h2>Which Overtime Hours Actually Count</h2>
        <section>
          <p>
            Qualified overtime compensation has to be required by the FLSA: hours over 40 in a workweek, paid
            to a non-exempt employee, with the premium reported on a W-2, 1099 or similar statement. That
            definition excludes a surprising amount of pay that employees reasonably call overtime.
          </p>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th>Situation</th>
                  <th>Counts?</th>
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Hours 41–60 in a week, non-exempt, time and a half</td>
                  <td>Yes — the half-rate premium</td>
                  <td>The core FLSA case</td>
                </tr>
                <tr>
                  <td>Double time (2×) paid by the employer</td>
                  <td>Only the FLSA half</td>
                  <td>The extra half is contractual, not statutory</td>
                </tr>
                <tr>
                  <td>California daily overtime after 8 hours, week under 40</td>
                  <td>Generally no</td>
                  <td>State law, not the FLSA</td>
                </tr>
                <tr>
                  <td>Union contract premium above the FLSA rate</td>
                  <td>No</td>
                  <td>Owed under the agreement, not the statute</td>
                </tr>
                <tr>
                  <td>Federal employee whose overtime is FLSA-covered</td>
                  <td>Yes</td>
                  <td>FLSA applies to most federal employees</td>
                </tr>
                <tr>
                  <td>Overtime paid only under Title 5 or an agency policy</td>
                  <td>No</td>
                  <td>Not FLSA-required</td>
                </tr>
                <tr>
                  <td>Airline pilot or flight attendant</td>
                  <td>Generally no</td>
                  <td>Railway Labor Act coverage, not the FLSA</td>
                </tr>
                <tr>
                  <td>Self-employed or independent contractor</td>
                  <td>No</td>
                  <td>No FLSA overtime to begin with</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Double time is the case most often misread. The FLSA requires one and a half times the regular
            rate, so the statutory premium is half the rate. An employer that pays double time is adding
            another half on top from its own policy. The calculator shows that extra half as a separate,
            non-qualifying line rather than quietly folding it into the deduction.
          </p>
          <p>
            Federal employees need the same test. Most are covered by the FLSA, and overtime required under it
            can qualify. But a great deal of federal overtime is paid under Title 5 or an agency agreement,
            and that pay is not FLSA overtime. If your leave and earnings statement does not separate the two,
            ask your payroll office which authority the overtime was paid under before you claim it.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">ON THE PAPERWORK</p>
        <h2>Pay Stub, W-2 and Schedule 1-A</h2>
        <section>
          <p>
            During the year nothing on your pay stub changes: gross overtime, federal withholding, Social
            Security and Medicare all look the same. The new information appears at year end. For 2025,
            employers could report qualified overtime compensation separately in Box 14 of the W-2 or on a
            separate statement. From tax year 2026 they are required to report it separately, and that figure
            is what you carry to the return.
          </p>
          <p>
            The deduction is claimed on <strong>Schedule 1-A</strong>, the schedule the IRS created for the
            One Big Beautiful Bill deductions — overtime, tips, car loan interest and the senior deduction. It
            is not an itemized deduction, so it works alongside the standard deduction. If the W-2 box is
            blank or wrong, your pay stubs are the evidence; the IRS gave transition relief for 2025 while
            employers updated their systems.
          </p>
          <p>
            Keep the stubs. The figure that matters is the premium, and a stub that shows regular rate,
            overtime rate and overtime hours lets you rebuild it if the W-2 total looks off.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">SOFTWARE</p>
        <h2>TurboTax, QuickBooks and Tax Software</h2>
        <section>
          <p>
            In consumer tax software the deduction usually appears as a question about the new One
            Big Beautiful Bill deductions, or as &ldquo;qualified overtime&rdquo; in the deductions
            section. If the interview does not offer it, enter it through the Schedule 1-A
            adjustments rather than forcing it onto a business schedule. It is a personal deduction,
            not a business expense.
          </p>
          <p>
            QuickBooks is bookkeeping, not a 1040, so it will not calculate the deduction. What it can
            do is keep the overtime premium separate from straight time through the year, which is
            the hard part. Export the premium by quarter and reconcile it to the W-2 at filing.
          </p>
          <p>
            A common software mistake is entering the whole overtime payment instead of the premium.
            Only the half above the regular rate qualifies; the straight-time portion of those hours
            does not.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW IT COMPARES</p>
        <h2>Overtime vs Tips vs the Standard Deduction</h2>
        <section>
          <p>
            These are three different things and they stack. The standard deduction is the baseline
            every filer gets; the overtime and tips deductions are claimed on top of it, on Schedule
            1-A. Neither new deduction replaces the standard deduction, and neither requires
            itemizing.
          </p>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Overtime</th>
                  <th>Tips</th>
                  <th>Standard deduction (2026)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Maximum</td><td>{m0(OT_DEDUCTION_CAP.single)} / {m0(OT_DEDUCTION_CAP.married)}</td><td>{m0(25000)}</td><td>{m0(statusByKey.single.standardDeduction)} / {m0(statusByKey.married.standardDeduction)}</td></tr>
                <tr><td>Phase-out</td><td>Yes, {m0(OT_PHASEOUT_START.single)}–{m0(otPhaseoutEnd("single"))}</td><td>Yes, {m0(OT_PHASEOUT_START.single)}–{m0(400000)}</td><td>No, but it phases out for dependents</td></tr>
                <tr><td>What it covers</td><td>FLSA overtime premium</td><td>Qualified tips in listed jobs</td><td>A flat amount of income</td></tr>
                <tr><td>Itemize required?</td><td>No</td><td>No</td><td>No</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            The practical comparison is overtime vs tips, because a worker can have both. Tips get the
            larger cap and the longer phase-out, but a narrower eligibility list. The{" "}
            <a href="/no-tax-on-overtime-vs-tips">full overtime vs tips comparison</a> walks through
            the caps, the shared MAGI and a worked example of claiming both.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">YEAR BY YEAR</p>
        <h2>2026, 2027 and 2028: What Changes</h2>
        <section>
          <p>
            The dollar amounts are fixed in the statute rather than indexed, so the cap and the phase-out
            thresholds are the same in each year of the window. What moves is the rest of the tax code: the
            bracket thresholds rise with inflation, so the marginal rate that a given deduction saves can
            shift slightly from one year to the next.
          </p>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th>Tax year</th>
                  <th>Cap (single / joint)</th>
                  <th>Phase-out starts</th>
                  <th>Claimed on</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2025</td>
                  <td>{m0(OT_DEDUCTION_CAP.single)} / {m0(OT_DEDUCTION_CAP.married)}</td>
                  <td>{m0(OT_PHASEOUT_START.single)} / {m0(OT_PHASEOUT_START.married)}</td>
                  <td>2025 return, filed 2026</td>
                  <td>First year; transition relief applied</td>
                </tr>
                <tr>
                  <td>2026</td>
                  <td>{m0(OT_DEDUCTION_CAP.single)} / {m0(OT_DEDUCTION_CAP.married)}</td>
                  <td>{m0(OT_PHASEOUT_START.single)} / {m0(OT_PHASEOUT_START.married)}</td>
                  <td>2026 return, filed 2027</td>
                  <td>In force</td>
                </tr>
                <tr>
                  <td>2027</td>
                  <td>{m0(OT_DEDUCTION_CAP.single)} / {m0(OT_DEDUCTION_CAP.married)}</td>
                  <td>{m0(OT_PHASEOUT_START.single)} / {m0(OT_PHASEOUT_START.married)}</td>
                  <td>2027 return, filed 2028</td>
                  <td>In force</td>
                </tr>
                <tr>
                  <td>2028</td>
                  <td>{m0(OT_DEDUCTION_CAP.single)} / {m0(OT_DEDUCTION_CAP.married)}</td>
                  <td>{m0(OT_PHASEOUT_START.single)} / {m0(OT_PHASEOUT_START.married)}</td>
                  <td>2028 return, filed 2029</td>
                  <td>Last scheduled year</td>
                </tr>
                <tr className="rate-total">
                  <td>2029</td>
                  <td colSpan={2}>Not available unless Congress extends the provision</td>
                  <td>—</td>
                  <td>Sunsets</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            So the answer to &ldquo;will no tax on overtime continue in 2027?&rdquo; is yes — 2027 is the third
            year of a four-year window, and no extension is needed to claim it. The open question is 2029 and
            beyond. As of November 30, 2026 no extension has been enacted, and proposals to make the deduction
            permanent have not become law. The calculator will keep the current figures until the statute
            changes.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FAQ</p>
        <h2>No Tax on Overtime Calculator — Frequently Asked Questions</h2>
        <section>
          {SEO.faqs.map((f, i) => (
            <details key={i}>
              <summary>{f.q}<span>+</span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">SOURCES</p>
        <h2>Where These Figures Come From</h2>
        <section>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            The deduction, the {m0(OT_DEDUCTION_CAP.single)} / {m0(OT_DEDUCTION_CAP.married)} caps and the{" "}
            {m0(OT_PHASEOUT_START.single)} / {m0(OT_PHASEOUT_START.married)} phase-out thresholds come from the
            One Big Beautiful Bill Act (P.L. 119-21) and the IRS Working Families Tax Cuts guidance. The
            definition of qualified overtime compensation, the Social Security number requirement, the
            treatment of collective-bargaining and state-law overtime and the separate W-2 and 1099 reporting
            come from the IRS questions and answers on the new deduction (Fact Sheet 2026-01, superseded by
            FS-2026-13), and Notice 2025-62 and Notice 2025-69.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> this is a planning tool, not tax advice. The deduction interacts with
            your full return, state treatment varies, and the law may change after the last-updated date above.
            Confirm your situation with a tax professional or the current IRS guidance before filing.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED</p>
        <h2>More Overtime and Pay Tools</h2>
        <section>
          <ul className="checklist">
            <li><a href="/no-tax-on-overtime">No Tax on Overtime — the 2026–2028 deduction rules explained</a></li>
            <li><a href="/no-tax-on-tips">No Tax on Tips — the $25,000 deduction explained</a></li>
            <li><a href="/no-tax-on-overtime-vs-tips">Overtime vs Tips — caps and claiming both</a></li>
            <li><a href="/no-tax-on-overtime-by-state">Overtime and Tips by State</a></li>
            <li><a href="/overtime-calculator">Overtime Calculator — time and a half and double time pay</a></li>
            <li><a href="/tax-on-commission">Tax on Commission and Bonus Payments</a></li>
            <li><a href="/2027-tax-brackets">2027 Tax Brackets — what the deduction is worth next year</a></li>
            <li><a href="/">Paycheck Calculator — take-home pay after every deduction</a></li>
            <li><a href="/post-tax-deductions">Pre-Tax vs Post-Tax Deductions</a></li>
          </ul>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
