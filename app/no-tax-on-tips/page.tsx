import type { Metadata } from "next";
import statesData from "../data/states.json";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import NoTaxTipsCalculator from "../components/NoTaxTipsCalculator";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";
import {
  TIPS_CAP,
  TIPS_PHASEOUT_START,
  TIPS_PHASEOUT_PER_1000,
  tipsPhaseoutEnd,
} from "../lib/tipsDeduction";
import { estimateTips } from "../lib/tipsDeduction";

const m0 = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const pct1 = (n: number) => (n * 100).toFixed(1) + "%";

type StateRow = { name: string; abbr: string; hasStateTax: boolean };

const STATE_OPTIONS = (statesData as StateRow[])
  .filter((s) => s.abbr !== "NYC")
  .map((s) => ({ value: s.abbr, label: s.name, noTax: !s.hasStateTax }))
  .sort((a, b) => a.label.localeCompare(b.label));

const AMOUNT_ROWS = [5000, 10000, 15000, 20000, 25000, 30000].map((tips) => ({
  tips,
  ...estimateTips({ tips, otherIncome: 40000, status: "single" }),
}));

const PHASEOUT_ROWS = [150000, 200000, 250000, 300000, 350000, 400000].map((magi) => {
  const over = Math.max(0, magi - TIPS_PHASEOUT_START.single);
  const cut = Math.min(TIPS_CAP, Math.floor(over / 1000) * TIPS_PHASEOUT_PER_1000);
  return { magi, over, cut, left: TIPS_CAP - cut };
});

const CATEGORIES = [
  { code: "100s", name: "Beverage and Food Service", examples: "Servers, bartenders, baristas, bussers, food runners, banquet staff" },
  { code: "200s", name: "Entertainment and Events", examples: "Casino dealers, event staff, ushers, performers who receive tips" },
  { code: "300s", name: "Hospitality and Guest Services", examples: "Hotel housekeepers, bellhops, concierge staff, valets" },
  { code: "400s", name: "Home Services", examples: "House cleaners, dog walkers, home maintenance workers, movers" },
  { code: "500s", name: "Personal Services", examples: "Personal assistants, pet sitters, errand runners, floral designers" },
  { code: "600s", name: "Personal Appearance and Wellness", examples: "Hair stylists, barbers, nail technicians, massage therapists, tattoo artists" },
  { code: "700s", name: "Recreation and Instruction", examples: "Golf caddies, ski instructors, personal trainers, tour guides, swim instructors" },
  { code: "800s", name: "Transportation and Delivery", examples: "Taxi and rideshare drivers, delivery drivers, movers, water taxi operators, gas pump attendants" },
];

const SEO: StandaloneSeo = {
  slug: "no-tax-on-tips",
  title: "No Tax on Tips 2026–2028 — The $25,000 Deduction Explained",
  description:
    "No tax on tips explained: up to $25,000 of qualified tips, a $150,000 income phase-out and 70+ eligible jobs. Use the calculator and see who qualifies in 2026–2028.",
  crumb: "No Tax on Tips",
  appName: "No Tax on Tips Calculator",
  faqs: [
    { q: "Is there really no tax on tips?", a: "No. The One Big Beautiful Bill Act created a federal income tax deduction for qualified tips, capped at $25,000 for tax years 2025 through 2028. Social Security and Medicare are still withheld, most states still tax the tips, and anything above the cap or outside the income range is taxed normally. The benefit arrives when you file, not in your paycheck." },
    { q: "How much can I deduct in tips?", a: "Up to $25,000 of qualified tips a year, for both single and joint filers, before the income phase-out. Only tips in an occupation on the IRS list count, and they must be reported on a W-2, 1099-NEC, 1099-MISC, 1099-K or Form 4137. Base pay, service charges and promotions are not tips." },
    { q: "What is the income limit for the tips deduction?", a: "The deduction starts phasing out above $150,000 of modified AGI, or $300,000 on a joint return, falling by $100 for every $1,000 above the threshold. Because the cap is $25,000, it reaches zero at $400,000 for single filers and $550,000 for joint filers." },
    { q: "Which jobs qualify for no tax on tips?", a: "The IRS final regulations list more than 70 occupations in eight categories: beverage and food service, entertainment and events, hospitality and guest services, home services, personal services, personal appearance and wellness, recreation and instruction, and transportation and delivery. The list is specific — if your occupation is not on it, the tips do not qualify even if customers tip you." },
    { q: "Do DoorDash and Uber drivers qualify for the tips deduction?", a: "Their occupation is in the transportation and delivery category, so the tip portion can qualify if it is separately reported on a 1099-K, 1099-NEC or 1099-MISC. Base pay, surge pricing, quests and promotions are not tips and never count. Self-employed drivers can only deduct up to their net business income." },
    { q: "Do I have to itemize to claim the tips deduction?", a: "No. It is available with the standard deduction, so you do not need to itemize. It is claimed on Schedule 1-A, separately from Schedule A." },
    { q: "Can I claim both no tax on tips and no tax on overtime?", a: "Yes. They are separate deductions with separate caps on Schedule 1-A: up to $25,000 of qualified tips and up to $12,500 of qualified overtime premium ($25,000 joint). Both use the same modified AGI for their phase-outs, so a high income can reduce both at once." },
    { q: "Do I have to report cash tips to get the deduction?", a: "Yes. Only tips that are reported on a W-2, 1099 or Form 4137 can be deducted. Unreported cash tips are still taxable income, and reporting them on Form 4137 is what puts them on the return — and makes them eligible for the deduction." },
    { q: "Does the tips deduction reduce Social Security and Medicare tax?", a: "No. It reduces federal income tax only. Employees still pay 6.2% Social Security and 1.45% Medicare on their tips, and self-employed workers still pay self-employment tax on net earnings." },
    { q: "Can married filing separately claim the tips deduction?", a: "No. Married taxpayers filing separately cannot claim the qualified tips deduction. Joint filers use the $300,000 phase-out threshold; single filers use $150,000." },
    { q: "Are service charges counted as tips?", a: "Generally no. An automatic service charge, such as 18% for a large party, is not a tip unless the customer has the option to disregard or modify it. Amounts distributed from a mandatory service charge are wages, not qualified tips." },
    { q: "Is no tax on tips permanent?", a: "No. It applies to tax years 2025 through 2028 and is scheduled to expire after 2028. As of November 30, 2026 no extension has been enacted." },
    { q: "How do I claim the tips deduction on my return?", a: "Your employer or platform reports qualified tips on a W-2 or 1099, and you carry the figure to Schedule 1-A. For 2025 the separate reporting was optional and the IRS allowed other ways to rebuild the figure; from tax year 2026 separate reporting is required." },
    { q: "Does no tax on tips apply in California?", a: "The federal deduction applies in every state, but California taxes tips as ordinary wages and starts from federal AGI rather than federal taxable income, so the new federal deduction does not flow through automatically. Check the FTB guidance before assuming a California benefit." },
    { q: "What happens if my tips are above $25,000?", a: "The excess is taxed like ordinary income. The deduction covers the first $25,000 of qualified tips, then stops; the phase-out can reduce even that amount once modified AGI passes $150,000 ($300,000 joint)." },
  ],
};

export const metadata: Metadata = standaloneMetadata(SEO);

export default function NoTaxOnTipsPage() {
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
        <span>No Tax on Tips</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">OBBBA TIPS DEDUCTION · TAX YEARS 2025–2028</div>
        <h1>No Tax on Tips — The $25,000 Deduction Explained</h1>
        <p className="hero-copy">
          <strong>No tax on tips</strong> is shorthand for a federal deduction worth up to{" "}
          {m0(TIPS_CAP)} of qualified tips, available for tax years 2025 through 2028. It is not an
          exemption: payroll tax still comes out, most states still tax the tips, and only tips in an
          occupation on the IRS list count. Use the calculator below, or read the rules first.
        </p>
        <p style={{ fontSize: 12, color: "#7a8a98", marginTop: 8 }}>
          Last updated November 30, 2026 · Rules: P.L. 119-21 and IRS final regulations TD 10044
          (IR-2026-49) · Tax years 2025–2028
        </p>
      </section>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 20px 40px" }}>
        <NoTaxTipsCalculator states={STATE_OPTIONS} />
      </div>

      <article className="long-seo">
        <p className="kicker">WHAT IT IS</p>
        <h2>No Tax on Tips Explained</h2>
        <section>
          <p>
            The One Big Beautiful Bill Act created a deduction for <strong>qualified tips</strong>.
            For tax years 2025 through 2028, a worker can subtract up to {m0(TIPS_CAP)} of qualified
            tips from the income the federal government taxes. It is available to itemizers and
            non-itemizers alike, so taking the standard deduction does not cost you the break.
          </p>
          <p>
            Three limits do most of the work. Only tips in an occupation on the IRS list qualify.
            The tips must be reported on a W-2, 1099 or Form 4137. And the deduction is capped at{" "}
            {m0(TIPS_CAP)}, then phased out with income. Calling it &ldquo;no tax on tips&rdquo;
            overstates all three.
          </p>
          <p>
            The deduction saves you your marginal rate, not the full amount. Deducting $10,000 of
            tips in the 22% bracket saves about $2,200 of federal income tax. On the same $10,000,
            Social Security and Medicare take about $765, and the state may take more. That is the
            difference between a deduction and an exemption.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE LIMITS</p>
        <h2>The $25,000 Cap and the Income Phase-Out</h2>
        <section>
          <p>
            The cap is <strong>{m0(TIPS_CAP)}</strong> for both single and joint filers. Above{" "}
            {m0(TIPS_PHASEOUT_START.single)} of modified AGI ({m0(TIPS_PHASEOUT_START.married)}{" "}
            joint), the deduction falls by {TIPS_PHASEOUT_PER_1000} for every $1,000 of income. It
            reaches zero at {m0(tipsPhaseoutEnd("single"))} single and{" "}
            {m0(tipsPhaseoutEnd("married"))} joint — a longer runway than the overtime deduction,
            which runs out at {m0(275000)} and {m0(550000)}.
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
            Two details catch people out. Modified AGI includes the tips themselves, so a strong tip
            year can push you toward the phase-out. And married filing separately cannot claim the
            tips deduction at all, so a couple that files that way loses it entirely.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">WHO QUALIFIES</p>
        <h2>Which Jobs Qualify for No Tax on Tips?</h2>
        <section>
          <p>
            The IRS final regulations list more than 70 occupations in eight categories. The list is
            specific: if your occupation is not on it, tips do not qualify just because customers
            tip you. These are the categories, with common examples — the regulation, not this table,
            is the legal list.
          </p>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Category</th>
                  <th>Examples</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map((c) => (
                  <tr key={c.code}>
                    <td>{c.code}</td>
                    <td>{c.name}</td>
                    <td>{c.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The tip itself also has to meet the definition. It must be paid voluntarily by a
            customer, in cash or an electronic equivalent such as a card, gift card or payment app,
            and it must reach you directly or through a tip pool. An automatic service charge is not
            a tip unless the customer can disregard or modify it.
          </p>
          <p>
            Worked example: a server earns $8,000 of reported tips and $30,000 of wages. Modified AGI
            is $38,000, so the full $8,000 is under the cap and outside the phase-out. At a 12%
            marginal rate the deduction saves about $960 of federal income tax. The same $8,000 still
            carries about $612 of Social Security and Medicare.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">GIG WORK</p>
        <h2>DoorDash, Uber and Gig Tips</h2>
        <section>
          <p>
            Rideshare and delivery drivers sit in the transportation and delivery category, so the
            tip portion of their pay can qualify. The distinction that matters is what counts as a
            tip: the amount a customer adds for service. Base pay, surge pricing, quests, challenges
            and promotions are not tips, and no amount of them increases the deduction.
          </p>
          <p>
            Gig workers usually receive a 1099-K, 1099-NEC or 1099-MISC rather than a W-2. That is
            fine: the statute and regulations allow self-employed workers to claim the deduction if
            their occupation is on the list and the tips are reported. The catch is the net-income
            limit — a self-employed driver cannot deduct more than the net profit of the business.
          </p>
          <p>
            Keep the platform statements that separate tips from other pay. If a 1099-K lumps
            everything together, the monthly earnings summaries are the evidence for the tip figure.
            The IRS has been explicit that recharacterising base pay or fees as tips does not work.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">ON THE PAPERWORK</p>
        <h2>How to Claim the Tips Deduction</h2>
        <section>
          <p>
            The figure has to appear on a statement: Form W-2, 1099-NEC, 1099-MISC, 1099-K, or Form
            4137 for tips you report yourself. Cash tips that never make it onto one of those forms
            are still taxable income, and reporting them on Form 4137 is what makes them eligible for
            the deduction.
          </p>
          <p>
            The deduction is claimed on <strong>Schedule 1-A</strong>, alongside the overtime, car
            loan interest and senior deductions. For 2025, separate reporting of qualified tips was
            optional and the IRS allowed other ways to rebuild the figure; from tax year 2026,
            employers and payers are required to report it separately.
          </p>
          <p>
            Keep the statements and the tip logs. If the reported figure is wrong, the log is how you
            support the correct amount.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE OTHER DEDUCTION</p>
        <h2>Tips and the Standard Deduction</h2>
        <section>
          <p>
            The tips deduction is not the standard deduction and does not replace it. You take the
            standard deduction as usual, then subtract qualified tips on Schedule 1-A on top. That is
            why the break is available to people who do not itemize.
          </p>
          <p>
            Do not confuse the deduction with not reporting tips. All tips are income and must be
            reported; the deduction only reduces the federal income tax on the portion that qualifies.
            Nor is it a credit: a $10,000 deduction in the 22% bracket is worth $2,200, not $10,000.
          </p>
          <p>
            If you also work overtime, the two deductions stack. The{" "}
            <a href="/no-tax-on-overtime-vs-tips">overtime vs tips comparison</a> shows how the caps
            and phase-outs interact on one return.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">AMOUNTS</p>
        <h2>No Tax on Tips Up to $25,000 — What Each Amount Is Worth</h2>
        <section>
          <p>
            The table holds other income at $40,000 for a single filer, so the phase-out does not
            interfere, and shows what different tip totals are actually worth. The pattern is simple:
            the deduction tracks the tips until the {m0(TIPS_CAP)} cap, then stops. The tax saved is
            the deduction times your marginal rate.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Qualified tips</th>
                  <th>Deduction</th>
                  <th>Federal tax saved</th>
                  <th>Share of tips</th>
                </tr>
              </thead>
              <tbody>
                {AMOUNT_ROWS.map((row) => (
                  <tr key={row.tips} className={row.tips > TIPS_CAP ? "rate-total" : undefined}>
                    <td>{m0(row.tips)}</td>
                    <td>{m0(row.deduction)}</td>
                    <td><strong>{m0(row.saved)}</strong></td>
                    <td>{pct1(row.savedShareOfTips)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            At {m0(30000)} of tips the deduction stays at {m0(TIPS_CAP)}; the last {m0(5000)} is
            taxed like any other income. The same logic applies at $50,000 or $100,000 of tips — the
            cap, not the total, sets the benefit.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">BY STATE</p>
        <h2>No Tax on Tips by State</h2>
        <section>
          <p>
            The deduction is federal, so it applies the same way in every state. What changes is the
            state income tax. Nine states levy no income tax on wages — Alaska, Florida, Nevada, New
            Hampshire, South Dakota, Tennessee, Texas, Washington and Wyoming — so for workers there
            the federal figure is the whole benefit.
          </p>
          <p>
            California is the largest tipped-worker state and the most common question. It taxes tips
            as ordinary wages and starts from federal AGI rather than federal taxable income, so the
            new federal deduction does not flow through automatically; check the FTB guidance. New
            York, Illinois, Pennsylvania and Ohio all tax tips as wages, with their own rules on
            whether federal deductions carry over. The{" "}
            <a href="/no-tax-on-overtime-by-state">state-by-state table</a> covers all 50 states for
            both tips and overtime.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">YEAR BY YEAR</p>
        <h2>2026, 2027 and 2028: What Changes</h2>
        <section>
          <p>
            The cap and the phase-out thresholds are fixed in the statute, so they do not move from
            year to year inside the window. The bracket thresholds do move with inflation, so the
            marginal rate a given deduction saves can shift slightly.
          </p>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th>Tax year</th>
                  <th>Cap</th>
                  <th>Phase-out starts</th>
                  <th>Claimed on</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>2025</td><td>{m0(TIPS_CAP)}</td><td>{m0(TIPS_PHASEOUT_START.single)} / {m0(TIPS_PHASEOUT_START.married)}</td><td>2025 return, filed 2026</td><td>First year; transition relief</td></tr>
                <tr><td>2026</td><td>{m0(TIPS_CAP)}</td><td>{m0(TIPS_PHASEOUT_START.single)} / {m0(TIPS_PHASEOUT_START.married)}</td><td>2026 return, filed 2027</td><td>In force</td></tr>
                <tr><td>2027</td><td>{m0(TIPS_CAP)}</td><td>{m0(TIPS_PHASEOUT_START.single)} / {m0(TIPS_PHASEOUT_START.married)}</td><td>2027 return, filed 2028</td><td>In force</td></tr>
                <tr><td>2028</td><td>{m0(TIPS_CAP)}</td><td>{m0(TIPS_PHASEOUT_START.single)} / {m0(TIPS_PHASEOUT_START.married)}</td><td>2028 return, filed 2029</td><td>Last scheduled year</td></tr>
                <tr className="rate-total"><td>2029</td><td colSpan={2}>Not available unless Congress extends it</td><td>—</td><td>Sunsets</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">SOFTWARE</p>
        <h2>TurboTax, H&amp;R Block and QuickBooks</h2>
        <section>
          <p>
            In consumer tax software, the deduction usually appears as a question about the new
            One Big Beautiful Bill deductions, or directly as &ldquo;qualified tips&rdquo; in the
            deductions section. If the interview does not offer it, enter it through the Schedule 1-A
            adjustments rather than forcing it onto a business schedule. It is a personal deduction,
            not a business expense.
          </p>
          <p>
            QuickBooks is bookkeeping, not a 1040, so it will not calculate the deduction. What it can
            do is keep tips separate from base pay and service charges through the year, which is the
            hard part. Export the tip total by quarter and reconcile it to the W-2 or 1099 at filing.
          </p>
          <p>
            A common software mistake is entering the whole 1099-K as tips. Only the tip portion
            qualifies; base pay, delivery fees and promotions do not.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FAQ</p>
        <h2>No Tax on Tips — Frequently Asked Questions</h2>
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
            The $25,000 cap and the {m0(TIPS_PHASEOUT_START.single)} / {m0(TIPS_PHASEOUT_START.married)}{" "}
            phase-out come from the One Big Beautiful Bill Act (P.L. 119-21) and the IRS Working
            Families Tax Cuts guidance. The occupation list, the definition of a qualified tip, the
            reporting requirements and the net-income limit for self-employed workers come from the
            final regulations (TD 10044) and IR-2026-49.
          </p>
          <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 14 }}>
            <strong>Disclaimer:</strong> this is a planning tool, not tax advice. The deduction
            interacts with your full return, state treatment varies, and the IRS list controls which
            occupations qualify. Confirm your situation with a tax professional or the current IRS
            guidance before filing. Last updated November 30, 2026.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">RELATED</p>
        <h2>More Tips, Overtime and Pay Tools</h2>
        <section>
          <ul className="checklist">
            <li><a href="/no-tax-on-overtime-vs-tips">No Tax on Overtime vs Tips — can you claim both?</a></li>
            <li><a href="/no-tax-on-overtime-by-state">No Tax on Overtime and Tips by State</a></li>
            <li><a href="/no-tax-on-overtime-calculator">No Tax on Overtime Calculator</a></li>
            <li><a href="/no-tax-on-overtime">No Tax on Overtime — the 2026–2028 deduction explained</a></li>
            <li><a href="/">Paycheck Calculator — take-home pay after every deduction</a></li>
            <li><a href="/tax-on-commission">Tax on Commission and Bonus Payments</a></li>
          </ul>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
