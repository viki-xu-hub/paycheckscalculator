import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";
import {
  OT_DEDUCTION_CAP,
  OT_PHASEOUT_START,
  OT_PHASEOUT_PER_1000,
  OT_YEARS,
  otPhaseoutEnd,
} from "../lib/overtimeDeduction";

const m0 = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const SEO: StandaloneSeo = {
  slug: "no-tax-on-overtime",
  title: "No Tax on Overtime 2026–2028 — Deduction Rules Explained",
  description:
    "No tax on overtime explained: the One Big Beautiful Bill deduction covers up to $12,500 of overtime premium ($25,000 joint) for 2025–2028. Who qualifies, the income limit, and what happens in 2027.",
  crumb: "No Tax on Overtime",
  faqs: [
    {
      q: "Is there really no tax on overtime?",
      a: "Not entirely — the name is shorthand. The One Big Beautiful Bill Act created a federal income tax deduction for qualified overtime compensation for tax years 2025 through 2028. It removes income tax on up to $12,500 of overtime premium ($25,000 for joint filers), but Social Security and Medicare are still withheld, most states still tax the overtime, and anything above the cap is taxed normally.",
    },
    {
      q: "How does no tax on overtime work?",
      a: "It works as a deduction, not an exemption. Your employer still withholds tax from each overtime paycheck during the year. At filing, you report your qualified overtime compensation — the premium half of FLSA time-and-a-half — and deduct up to $12,500 ($25,000 joint) from the income the federal government taxes. The benefit arrives as a smaller tax bill or a larger refund, not as a bigger paycheck during the year.",
    },
    {
      q: "What does no tax on overtime mean?",
      a: "It means a capped federal income tax deduction on the premium half of FLSA overtime, not tax-free overtime. The phrase is political shorthand. Payroll tax still applies, most states still tax the pay, and anything above $12,500 ($25,000 joint) of premium is taxed normally.",
    },
    {
      q: "Did the no tax on tips and overtime bill pass?",
      a: "Yes. Both provisions were enacted in the One Big Beautiful Bill Act, P.L. 119-21, signed on July 4, 2025. The overtime deduction is capped at $12,500 ($25,000 joint) and the tips deduction at $25,000, both phasing out above $150,000 of modified AGI ($300,000 joint), and both running for tax years 2025 through 2028.",
    },
    {
      q: "Is the overtime tax deduction the same as an exemption?",
      a: "No. An exemption would remove the income from taxation entirely, including payroll tax. This is an overtime tax deduction: it reduces taxable income for federal income tax only, is capped, and phases out with income. Calling it 'no tax on overtime' overstates it in three separate ways.",
    },
    {
      q: "Does the overtime deduction reduce Social Security and Medicare tax?",
      a: "No. It is a deduction against income for federal income tax purposes, claimed on your return. Social Security at 6.2% and Medicare at 1.45% still apply to every overtime dollar, and your employer still withholds them from each paycheck.",
    },
    {
      q: "What counts as qualified overtime compensation?",
      a: "Only overtime required by the Fair Labor Standards Act — generally hours over 40 in a workweek — and only the premium above your regular rate. The IRS has been explicit that overtime owed solely under a collective bargaining agreement, a state daily-overtime law, or an employer policy does not qualify if the FLSA itself did not require it. The amount must be reported on a Form W-2, Form 1099 or similar statement.",
    },
    {
      q: "Does double time qualify for the overtime deduction?",
      a: "Only up to the FLSA premium. The FLSA requires one and a half times the regular rate, so the statutory premium is half the rate. If an employer pays double time, the extra half comes from the employer's policy rather than the statute and is generally treated as non-qualifying. The qualified amount is still half the regular rate for the hours worked.",
    },
    {
      q: "Do federal employees get the no tax on overtime deduction?",
      a: "Many do, but only for overtime the FLSA requires. Most federal employees are FLSA-covered, and that overtime can qualify. Overtime paid under Title 5 authorities, a collective bargaining agreement or an agency policy alone is not FLSA overtime, so it generally does not count.",
    },
    {
      q: "Do airline pilots and flight attendants qualify?",
      a: "Generally no. Airline and railroad employees are covered by the Railway Labor Act rather than the FLSA, and the deduction is limited to FLSA-required overtime. Some ground and support roles are FLSA-covered, so check your classification and the current IRS guidance.",
    },
    {
      q: "Does no tax on overtime apply to self-employed or 1099 workers?",
      a: "Generally no. There is no FLSA overtime for a self-employed person or an independent contractor, so there is no qualified overtime compensation to deduct. The deduction belongs to employees whose overtime the FLSA requires and whose pay is reported on a W-2, 1099 or similar statement.",
    },
    {
      q: "Do I need to itemize to claim it?",
      a: "No. The deduction is available whether or not you itemize, so you can take the standard deduction and still claim it. You do need a Social Security number valid for employment.",
    },
    {
      q: "How much overtime can I deduct?",
      a: "Up to $12,500 a year if you file single, or $25,000 if you file jointly, before the income phase-out. The deduction covers only the premium portion — the extra half in time-and-a-half — not the whole overtime payment. Someone paid $30 an hour who works 200 overtime hours earns $9,000 in overtime, of which $3,000 is premium; the $3,000 is what counts.",
    },
    {
      q: "Is no tax on overtime permanent?",
      a: "No. It is scheduled to expire after tax year 2028. As of November 30, 2026 no extension has been enacted. Proposals to make the deduction permanent have been discussed but are not law, so 2029 is scheduled to return to the old rules unless Congress acts.",
    },
    {
      q: "How do I claim no tax on overtime on my return?",
      a: "The IRS created Schedule 1-A for the new deductions — overtime, tips, car loan interest and the senior deduction. Your employer reports qualified overtime compensation separately on your W-2 — often in Box 14 — and you carry that figure to the schedule. For 2025 the separate reporting was optional, so Notice 2025-69 allowed other ways to rebuild the figure; from 2026 employers are required to report it separately.",
    },
    {
      q: "Why is there still tax on my overtime paycheck?",
      a: "Because the relief is a deduction claimed on the annual return, not a payroll exemption. Employers keep withholding federal income tax, Social Security and Medicare from overtime all year. The deduction reduces taxable income when you file, which is why the benefit appears as a smaller balance due or a larger refund rather than a bigger weekly deposit.",
    },
  ],
};

export const metadata: Metadata = standaloneMetadata(SEO);

const PHASEOUT_ROWS = [150000, 175000, 200000, 225000, 250000, 275000].map((magi) => {
  const over = Math.max(0, magi - OT_PHASEOUT_START.single);
  const cut = Math.min(OT_DEDUCTION_CAP.single, Math.floor(over / 1000) * OT_PHASEOUT_PER_1000);
  return { magi, over, cut, left: OT_DEDUCTION_CAP.single - cut };
});

export default function NoTaxOnOvertimePage() {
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
        <span>No Tax on Overtime</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">OBBBA OVERTIME DEDUCTION · {OT_YEARS}</div>
        <h1>No Tax on Overtime — What the Deduction Actually Does</h1>
        <p className="hero-copy">
          <strong>No tax on overtime</strong> is shorthand for a real but narrower rule: a federal deduction
          for qualified overtime compensation, worth up to {m0(OT_DEDUCTION_CAP.single)} (
          {m0(OT_DEDUCTION_CAP.married)} joint), covering the premium half of FLSA overtime for {OT_YEARS}. It
          does not make overtime tax-free. Run your own numbers in the{" "}
          <a href="/no-tax-on-overtime-calculator">no tax on overtime calculator</a>, or read on for the rules.
        </p>
        <p style={{ fontSize: 12, color: "#7a8a98", marginTop: 8 }}>
          Last updated November 30, 2026 · Based on P.L. 119-21 and IRS guidance FS-2026-13 · Tax years
          2025–2028
        </p>
      </section>

      <article className="long-seo">
        <p className="kicker">WHAT IT IS</p>
        <h2>No Tax on Overtime Explained</h2>
        <section>
          <p>
            The One Big Beautiful Bill Act created a deduction for{" "}
            <strong>qualified overtime compensation</strong>. For tax years {OT_YEARS}, eligible workers
            subtract that overtime from the income the federal government taxes. It is available to itemizers
            and non-itemizers alike, so taking the standard deduction does not cost you the break.
          </p>
          <p>
            Three limits turn &ldquo;no tax on overtime&rdquo; into something more modest, and all three catch
            people out:
          </p>
          <ul className="checklist">
            <li><strong>Only the premium counts</strong> — the extra half in time-and-a-half, not the entire overtime payment</li>
            <li><strong>Only income tax</strong> — Social Security and Medicare still come out, and most states still tax it</li>
            <li><strong>Capped and phased out</strong> — {m0(OT_DEDUCTION_CAP.single)} single, {m0(OT_DEDUCTION_CAP.married)} joint, shrinking above {m0(OT_PHASEOUT_START.single)} of modified AGI</li>
          </ul>
          <h3>Premium, not total overtime</h3>
          <p>
            This is the single biggest misreading. If you earn $30 an hour and work 200 overtime hours in a
            year, you are paid $45 an hour for those hours — $9,000 of overtime pay. But only the premium above
            your regular rate qualifies: $15 an hour × 200 hours = <strong>$3,000</strong>. That $3,000 is the
            deduction figure, not $9,000.
          </p>
          <p>
            In practice the cap binds only for people with a great deal of overtime. Reaching the full{" "}
            {m0(OT_DEDUCTION_CAP.single)} at a $30 regular rate would take roughly 833 overtime hours in a year
            — about 16 extra hours every week.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE START DATE</p>
        <h2>When Does No Tax on Overtime Start?</h2>
        <section>
          <p>
            It started with <strong>tax year 2025</strong>. The first returns claiming the deduction were filed
            in 2026, and the provision runs through tax year 2028. There is no separate start date by state or
            by employer: it is a federal rule that applies to the tax year, not a payroll change with a launch
            day.
          </p>
          <p>
            That is why the question persists. Nothing visibly changed in a January paycheck. Employers kept
            withholding federal income tax, Social Security and Medicare from overtime, and the deduction only
            appeared when the return was filed. The IRS gave transition relief for 2025 while payroll systems
            updated how they report qualified overtime on the W-2, which added to the confusion.
          </p>
          <p>
            If you are asking about a particular year: 2025 is the first year you can claim, 2026 and 2027 are
            inside the window, and 2028 is the last scheduled year. Nothing about the start depends on when
            your employer adopted new payroll software.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE LAW</p>
        <h2>What Law Created No Tax on Overtime?</h2>
        <section>
          <p>
            The provision is in the <strong>One Big Beautiful Bill Act</strong>, Public Law 119-21, signed on
            July 4, 2025. It sits alongside the tips deduction, the car loan interest deduction and the senior
            deduction, all of which share the same structure: a capped, income-limited deduction claimed on the
            annual return rather than through payroll.
          </p>
          <p>
            The IRS implemented it with a question-and-answer fact sheet and, for filing,{" "}
            <strong>Schedule 1-A</strong> — the schedule created for these deductions. The definition of
            qualified overtime compensation, the Social Security number requirement, the exclusion of
            collective-bargaining and state-law overtime, and the W-2 reporting all come from that guidance
            rather than from the statute alone. The current fact sheet is FS-2026-13, which superseded
            FS-2026-01.
          </p>
          <p>
            Because the details live in guidance as well as statute, the practical rule can be tightened
            without a new law. That is the main reason to check the IRS page before filing rather than relying
            on a summary from the year the bill passed.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE SUNSET</p>
        <h2>Does No Tax on Overtime Expire in 2028 — and Will It Continue in 2027?</h2>
        <section>
          <p>
            Yes to 2027, and yes to the 2028 expiry. The statute covers tax years 2025 through 2028, so 2027 is
            fully inside the window and needs no extension. After 2028 the deduction is scheduled to disappear,
            and the 2029 tax year would return to the rules that applied before the bill.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tax year</th>
                  <th>Deduction available?</th>
                  <th>Claimed on the return filed in</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>2025</td><td>Yes — first year</td><td>2026</td></tr>
                <tr><td>2026</td><td>Yes</td><td>2027</td></tr>
                <tr><td>2027</td><td>Yes</td><td>2028</td></tr>
                <tr><td>2028</td><td>Yes — last scheduled year</td><td>2029</td></tr>
                <tr className="rate-total"><td>2029</td><td>No, unless Congress extends it</td><td>2030</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            As of November 30, 2026 no extension has been enacted. &ldquo;Permanent&rdquo; and
            &ldquo;sunset&rdquo; are the two words to watch: several proposals would make the deduction
            permanent, but a proposal is not law, and this page will keep saying 2028 until the statute says
            otherwise. If you are planning a year ahead, treat 2029 as a year without the deduction and treat
            any extension as upside.
          </p>
          <p>
            The dollar amounts do not change inside the window. The cap stays at{" "}
            {m0(OT_DEDUCTION_CAP.single)} ({m0(OT_DEDUCTION_CAP.married)} joint) and the phase-out still starts
            at {m0(OT_PHASEOUT_START.single)} ({m0(OT_PHASEOUT_START.married)} joint) in each of 2025, 2026,
            2027 and 2028. Only the surrounding brackets move with inflation.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHO QUALIFIES</p>
        <h2>Does No Tax on Overtime Apply to Everyone?</h2>
        <section>
          <p>
            No. The overtime has to be required by the <strong>Fair Labor Standards Act</strong>. That
            generally means hours beyond 40 in a workweek, paid to a non-exempt employee.
          </p>
          <p>
            The IRS has stated this narrowly, and it excludes overtime many workers actually receive. Premium
            pay owed only under a collective bargaining agreement does not qualify. Neither does state daily
            overtime — California&apos;s time and a half after 8 hours in a day is a state entitlement, not an
            FLSA one, so the hours that were overtime only under California law fall outside the deduction. If
            you are exempt from FLSA overtime altogether, no amount of extra pay qualifies, whatever your
            contract calls it.
          </p>
          <p>
            You also need a <strong>Social Security number valid for employment</strong>, and the compensation
            has to be reported on a Form W-2, Form 1099 or similar statement. Self-employed workers and
            independent contractors do not have FLSA overtime, so there is nothing to deduct. Itemizing is not
            required.
          </p>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th>Your situation</th>
                  <th>Qualifies?</th>
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Non-exempt employee, hours over 40, time and a half</td><td>Yes — the premium half</td><td>The core FLSA case</td></tr>
                <tr><td>Double time paid by the employer</td><td>Only the FLSA half</td><td>The extra half is contractual</td></tr>
                <tr><td>California daily overtime, week under 40 hours</td><td>Generally no</td><td>State law, not FLSA</td></tr>
                <tr><td>Union contract premium above the FLSA rate</td><td>No</td><td>Owed under the agreement</td></tr>
                <tr><td>Exempt salaried employee</td><td>No</td><td>No FLSA overtime</td></tr>
                <tr><td>Self-employed or independent contractor</td><td>No</td><td>No FLSA overtime</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FEDERAL EMPLOYEES</p>
        <h2>Does No Tax on Overtime Apply to Federal Employees?</h2>
        <section>
          <p>
            Often yes, but the authority behind the overtime decides it. Most federal employees are covered by
            the FLSA, and overtime required under it can qualify for the deduction. Federal overtime paid under{" "}
            <strong>Title 5</strong>, a collective bargaining agreement or an agency policy is not FLSA
            overtime, so it generally does not count.
          </p>
          <p>
            In practice the two are mixed on the same leave and earnings statement, which is why this is worth
            checking rather than guessing. Ask your payroll office which authority each overtime payment was
            made under, and keep the statement. If the W-2 reports a qualified overtime figure separately,
            that is the figure the return starts from.
          </p>
          <p>
            The same logic explains the airline question. Pilots and flight attendants are covered by the
            Railway Labor Act rather than the FLSA, so their overtime is generally outside the deduction. Ground
            and support staff at the same airline may be FLSA-covered and may qualify.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE PHASE-OUT</p>
        <h2>Income Limits on the Overtime Deduction</h2>
        <section>
          <p>
            Above {m0(OT_PHASEOUT_START.single)} of modified AGI ({m0(OT_PHASEOUT_START.married)} joint), the
            cap falls by <strong>{OT_PHASEOUT_PER_1000} for every $1,000</strong> of income over the
            threshold. It reaches zero at {m0(otPhaseoutEnd("single"))} for single filers and{" "}
            {m0(otPhaseoutEnd("married"))} for joint filers.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Modified AGI (single)</th>
                  <th>Over threshold</th>
                  <th>Cap reduction</th>
                  <th>Maximum deduction</th>
                </tr>
              </thead>
              <tbody>
                {PHASEOUT_ROWS.map((row) => (
                  <tr key={row.magi} className={row.left === 0 ? "rate-total" : undefined}>
                    <td>{m0(row.magi)}</td>
                    <td>{m0(row.over)}</td>
                    <td>{row.cut === 0 ? "—" : "− " + m0(row.cut)}</td>
                    <td>{row.left === 0 ? <strong>{m0(0)}</strong> : m0(row.left)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Note that the phase-out works on modified AGI, which includes the overtime itself. A heavy overtime
            year can push you into the phase-out range that the overtime was supposed to be sheltered from.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHAT IT IS WORTH</p>
        <h2>What the Deduction Is Actually Worth</h2>
        <section>
          <p>
            A deduction saves you your marginal rate, not the full amount. Deducting $3,000 of overtime
            premium in the 22% bracket saves $660 in federal income tax — meaningful, but a long way from
            &ldquo;no tax on overtime.&rdquo; FICA on that same overtime is untouched.
          </p>
          <p>
            Your state may or may not follow the federal treatment. States that start from federal taxable
            income may pick it up automatically; states with their own definitions of income generally will
            not, and several have said so explicitly. Nine states levy no income tax on wages at all — Alaska,
            Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington and Wyoming — so there
            the federal figure is the whole benefit. California starts from federal AGI, so the new federal
            deduction does not flow through automatically, and California still taxes overtime as ordinary
            wages. Check your state before assuming the break flows through, or see the{" "}
            <a href="/no-tax-on-overtime-by-state">state-by-state table for all 50 states</a>.
          </p>
          <p>
            The{" "}
            <a href="/no-tax-on-overtime-calculator">no tax on overtime calculator</a> puts your own pay,
            overtime hours and filing status into the formula, including the phase-out, and the{" "}
            <a href="/overtime-calculator">overtime calculator</a> works out how much premium you actually
            accumulate in a year.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW TO CLAIM IT</p>
        <h2>How to Claim No Tax on Overtime on Your Return</h2>
        <section>
          <p>
            Employers report qualified overtime compensation separately on the W-2, often in Box 14 labeled{" "}
            <strong>OT</strong>. From tax year 2026 that separate reporting is required. For 2025 it was
            optional, and Notice 2025-69 set out how to rebuild the figure from pay records when an employer
            did not report it. You carry the figure to <strong>Schedule 1-A</strong>, the schedule for the new
            deductions, and it reduces taxable income alongside the standard deduction. There is no separate
            election and no need to itemize.
          </p>
          <p>
            Keep the pay stubs that show regular rate, overtime rate and overtime hours. If the W-2 box is
            blank or looks wrong, those stubs are how you rebuild the premium. The IRS gave transition relief
            for the 2025 tax year because not every employer had updated its reporting.
          </p>
          <p>
            One caution: the deduction reduces income tax, not self-employment tax and not the employee share
            of FICA. A return that claims it should still show the same Social Security and Medicare
            withholding as before.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FAQ</p>
        <h2>No Tax on Overtime — Frequently Asked Questions</h2>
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
            Deduction caps, phase-out thresholds and the {OT_YEARS} window come from the IRS Working Families
            Tax Cuts guidance on the One, Big, Beautiful Bill and P.L. 119-21. The definition of qualified
            overtime compensation, the Social Security number requirement, the treatment of
            collective-bargaining and state-law overtime, and the W-2 reporting come from the IRS questions and
            answers on the new deduction (Fact Sheet 2026-01, superseded by FS-2026-13).
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> this is a planning tool, not tax advice. The deduction interacts with
            your full return, and state treatment varies. Confirm your situation with a tax professional or the
            current IRS guidance before filing. Last updated November 30, 2026.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED</p>
        <h2>More Pay and Tax Calculators</h2>
        <section>
          <ul className="checklist">
            <li><a href="/no-tax-on-overtime-calculator">No Tax on Overtime Calculator — your pay, hours and filing status</a></li>
            <li><a href="/no-tax-on-tips">No Tax on Tips — the $25,000 deduction explained</a></li>
            <li><a href="/no-tax-on-overtime-vs-tips">Overtime vs Tips — can you claim both?</a></li>
            <li><a href="/no-tax-on-overtime-by-state">Overtime and Tips by State</a></li>
            <li><a href="/overtime-calculator">Overtime Calculator — time and a half and double time</a></li>
            <li><a href="/">Paycheck Calculator — take-home pay after all deductions</a></li>
            <li><a href="/tax-on-commission">Tax on Commission and Bonus Payments</a></li>
            <li><a href="/post-tax-deductions">Pre-Tax vs Post-Tax Deductions</a></li>
            <li><a href="/2027-tax-brackets">2027 Tax Brackets</a></li>
          </ul>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
