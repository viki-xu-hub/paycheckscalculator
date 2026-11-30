import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";
import { OT_DEDUCTION_CAP, OT_PHASEOUT_START, otDeductionFor, otPhaseoutEnd } from "../lib/overtimeDeduction";
import { TIPS_CAP, TIPS_PHASEOUT_START, tipsDeductionFor, tipsPhaseoutEnd } from "../lib/tipsDeduction";
import { ordinaryTax, statusByKey } from "../lib/qualifiedDividends";

const m0 = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const WAGES = 55000;
const PREMIUM = 10000;
const TIPS = 12000;
const MAGI = WAGES + PREMIUM + TIPS;
const FED = statusByKey.single;
const TAXABLE = Math.max(0, MAGI - FED.standardDeduction);
const OT_D = otDeductionFor(PREMIUM, MAGI, "single").deduction;
const TIPS_D = tipsDeductionFor(TIPS, MAGI, "single").deduction;
const TAX_BEFORE = ordinaryTax(TAXABLE, FED);
const TAX_OT_ONLY = ordinaryTax(Math.max(0, TAXABLE - OT_D), FED);
const TAX_TIPS_ONLY = ordinaryTax(Math.max(0, TAXABLE - TIPS_D), FED);
const TAX_BOTH = ordinaryTax(Math.max(0, TAXABLE - OT_D - TIPS_D), FED);

const SEO: StandaloneSeo = {
  slug: "no-tax-on-overtime-vs-tips",
  title: "No Tax on Overtime vs Tips — Caps, Phase-Outs and Claiming Both",
  description:
    "Overtime deduction vs tips deduction: the $12,500 and $25,000 caps, the $150,000 phase-out, who qualifies for each, and how to claim both on Schedule 1-A.",
  crumb: "Overtime vs Tips",
  faqs: [
    {
      q: "Can I claim both the overtime and tips deductions?",
      a: "Yes, if you qualify for both. They are separate deductions on Schedule 1-A with separate caps: up to $12,500 of qualified overtime premium ($25,000 joint) and up to $25,000 of qualified tips. Each is limited by its own cap and phase-out, and both use the same modified AGI.",
    },
    {
      q: "Do the caps add together?",
      a: "Yes. A single filer who qualifies for both can deduct up to $37,500 in total — $12,500 of overtime premium plus $25,000 of tips — before the phase-out. A joint return can reach $50,000, made up of $25,000 of overtime premium and $25,000 of tips.",
    },
    {
      q: "Does one deduction's phase-out affect the other?",
      a: "They share the same modified AGI, so a high income can reduce both at once. The overtime deduction phases out between $150,000 and $275,000 for single filers; the tips deduction runs between $150,000 and $400,000. In that range, overtime disappears first while tips are still partially available.",
    },
    {
      q: "Which deduction is easier to qualify for?",
      a: "Overtime, because it applies to any non-exempt employee with FLSA-required overtime. Tips are limited to more than 70 listed occupations and require the tips to be voluntary, reported and not a service charge. The tips cap is larger, but the eligibility gate is narrower.",
    },
    {
      q: "Can self-employed workers claim both?",
      a: "They can claim the tips deduction if their occupation is on the IRS list and the tips are reported, but the deduction is limited to net business income. They generally cannot claim the overtime deduction, because self-employed workers do not have FLSA-required overtime.",
    },
    {
      q: "Do I have to itemize to claim both?",
      a: "No. Both are available with the standard deduction and are claimed on Schedule 1-A, not Schedule A.",
    },
    {
      q: "Are both deductions on the same IRS schedule?",
      a: "Yes. Schedule 1-A is the schedule for the new One Big Beautiful Bill deductions — overtime, tips, car loan interest and the senior deduction. Each has its own line and its own cap.",
    },
    {
      q: "Does claiming both increase audit risk?",
      a: "Claiming a deduction you qualify for does not, by itself, increase audit risk. The risk comes from claiming amounts you cannot support. Keep the W-2 or 1099 that reports the overtime premium or tips, and the pay records that show how the figure was built.",
    },
  ],
};

export const metadata: Metadata = standaloneMetadata(SEO);

export default function NoTaxOnOvertimeVsTipsPage() {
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
        <span>Overtime vs Tips</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">OBBBA DEDUCTIONS · TAX YEARS 2025–2028</div>
        <h1>No Tax on Overtime vs Tips</h1>
        <p className="hero-copy">
          Two deductions, two caps, one schedule. <strong>No tax on overtime</strong> covers up to
          $12,500 of FLSA premium ($25,000 joint); <strong>no tax on tips</strong> covers up to
          $25,000 of qualified tips. If you work a tipped job and overtime, you can claim both — the
          comparison below shows how the caps and phase-outs interact.
        </p>
      </section>

      <article className="long-seo">
        <p className="kicker">SIDE BY SIDE</p>
        <h2>Overtime Deduction vs Tips Deduction</h2>
        <section>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Overtime</th>
                  <th>Tips</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Maximum deduction</td><td>{m0(OT_DEDUCTION_CAP.single)} single / {m0(OT_DEDUCTION_CAP.married)} joint</td><td>{m0(TIPS_CAP)} for both</td></tr>
                <tr><td>Phase-out starts</td><td>{m0(OT_PHASEOUT_START.single)} / {m0(OT_PHASEOUT_START.married)}</td><td>{m0(TIPS_PHASEOUT_START.single)} / {m0(TIPS_PHASEOUT_START.married)}</td></tr>
                <tr><td>Fully phased out</td><td>{m0(otPhaseoutEnd("single"))} / {m0(otPhaseoutEnd("married"))}</td><td>{m0(tipsPhaseoutEnd("single"))} / {m0(tipsPhaseoutEnd("married"))}</td></tr>
                <tr><td>Who qualifies</td><td>Non-exempt employees with FLSA-required overtime</td><td>Workers in 70+ listed tipped occupations, employees or self-employed</td></tr>
                <tr><td>What counts</td><td>The half-rate premium, not the whole overtime payment</td><td>Voluntary tips reported on a W-2, 1099 or Form 4137; not service charges</td></tr>
                <tr><td>Self-employed</td><td>Generally no</td><td>Yes, if listed, limited to net business income</td></tr>
                <tr><td>Married filing separately</td><td>Check the return rules</td><td>Cannot claim</td></tr>
                <tr><td>Claimed on</td><td>Schedule 1-A</td><td>Schedule 1-A</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            The headline difference is the cap: tips get {m0(TIPS_CAP)}, double the overtime cap, and
            the tips phase-out runs to {m0(tipsPhaseoutEnd("single"))} instead of{" "}
            {m0(otPhaseoutEnd("single"))}. The trade-off is eligibility. Overtime is available to any
            non-exempt employee who works past 40 hours; tips require an occupation on the IRS list
            and a tip that meets the regulatory definition.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BOTH AT ONCE</p>
        <h2>Can You Claim Both Deductions?</h2>
        <section>
          <p>
            Yes. The two deductions sit on separate lines of Schedule 1-A and have separate caps, so
            one does not use up the other. A single filer who qualifies for both can deduct up to{" "}
            {m0(OT_DEDUCTION_CAP.single + TIPS_CAP)} in total before the phase-out. A joint return
            can reach {m0(OT_DEDUCTION_CAP.married + TIPS_CAP)}.
          </p>
          <p>
            Here is a worked example for a single filer with {m0(WAGES)} of wages,{" "}
            {m0(PREMIUM)} of qualified overtime premium and {m0(TIPS)} of qualified tips. Modified AGI
            is {m0(MAGI)}, below the {m0(OT_PHASEOUT_START.single)} threshold, so both caps are
            intact.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Scenario</th>
                  <th>Deduction</th>
                  <th>Federal tax</th>
                  <th>Saved vs no deduction</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>No deductions</td><td>$0</td><td>{m0(TAX_BEFORE)}</td><td>—</td></tr>
                <tr><td>Overtime only</td><td>{m0(OT_D)}</td><td>{m0(TAX_OT_ONLY)}</td><td>{m0(TAX_BEFORE - TAX_OT_ONLY)}</td></tr>
                <tr><td>Tips only</td><td>{m0(TIPS_D)}</td><td>{m0(TAX_TIPS_ONLY)}</td><td>{m0(TAX_BEFORE - TAX_TIPS_ONLY)}</td></tr>
                <tr className="rate-total"><td>Both</td><td>{m0(OT_D + TIPS_D)}</td><td>{m0(TAX_BOTH)}</td><td><strong>{m0(TAX_BEFORE - TAX_BOTH)}</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p>
            The combined saving is not simply the sum of the two individual savings, because each deduction
            removes income at the margin and the marginal rate can change as taxable income falls. In
            this example the pair saves {m0(TAX_BEFORE - TAX_BOTH)} of federal income tax on{" "}
            {m0(OT_D + TIPS_D)} of deductions. Social Security and Medicare are untouched.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHICH IS WORTH MORE</p>
        <h2>Which Deduction Should You Care About?</h2>
        <section>
          <p>
            If you qualify for both, claim both — there is no election to make. The more useful
            question is which one is actually available to you. A server who works 45 hours a week in
            a busy restaurant may qualify for both. A rideshare driver who gets tips but no FLSA
            overtime qualifies only for tips. An warehouse worker with heavy overtime but no tips
            qualifies only for overtime.
          </p>
          <p>
            At the same income, the tips deduction is worth more because the cap is larger. But the
            overtime deduction is available to far more workers, and its definition is easier to
            satisfy: hours over 40, time and a half, a W-2. The tips deduction requires the occupation
            list, a voluntary tip, and a reportable statement — three gates that knock out a lot of
            pay that looks like a tip.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE PHASE-OUT TRAP</p>
        <h2>When Earning More Reduces Both</h2>
        <section>
          <p>
            Both deductions phase out over the same modified AGI range — starting at{" "}
            {m0(OT_PHASEOUT_START.single)} single and {m0(OT_PHASEOUT_START.married)} joint — but
            they end at different points. Overtime is fully gone at{" "}
            {m0(otPhaseoutEnd("single"))} single; tips survive until {m0(tipsPhaseoutEnd("single"))}.
            Between those two numbers, a worker can still claim part of the tips deduction while the
            overtime deduction has already disappeared.
          </p>
          <p>
            The trap is that the overtime and tips themselves count in modified AGI. A strong year can
            push you into the phase-out, so the last dollars of premium or tips add less to the
            deduction than the first. The calculators on the other pages model this automatically; if
            you are near {m0(OT_PHASEOUT_START.single)}, run both before assuming the full cap.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FAQ</p>
        <h2>Overtime vs Tips — Frequently Asked Questions</h2>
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
        <p className="kicker">RELATED</p>
        <h2>Run the Numbers</h2>
        <section>
          <ul className="checklist">
            <li><a href="/no-tax-on-overtime-calculator">No Tax on Overtime Calculator</a></li>
            <li><a href="/no-tax-on-tips">No Tax on Tips — the $25,000 deduction explained</a></li>
            <li><a href="/no-tax-on-overtime">No Tax on Overtime — the 2026–2028 deduction explained</a></li>
            <li><a href="/no-tax-on-overtime-by-state">No Tax on Overtime and Tips by State</a></li>
            <li><a href="/">Paycheck Calculator</a></li>
          </ul>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
