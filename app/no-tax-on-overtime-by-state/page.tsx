import type { Metadata } from "next";
import statesData from "../data/states.json";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { standaloneMetadata, standaloneSchemas, type StandaloneSeo } from "../lib/seo/standalonePage";

type StateRow = {
  name: string;
  abbr: string;
  slug: string;
  hasStateTax: boolean;
  taxRate: number;
  taxType: string;
  taxNotes: string;
  taxAgency: string;
};

const STATES = (statesData as StateRow[])
  .filter((s) => s.abbr !== "NYC")
  .sort((a, b) => a.name.localeCompare(b.name));

const NO_TAX = STATES.filter((s) => !s.hasStateTax);

const SEO: StandaloneSeo = {
  slug: "no-tax-on-overtime-by-state",
  title: "No Tax on Overtime by State 2026–2028 — All 50 States",
  description:
    "The federal overtime and tips deductions apply in every state, but state income tax does not. Compare all 50 states, including California, Texas, New York and the nine with no wage tax.",
  crumb: "No Tax on Overtime by State",
  faqs: [
    {
      q: "Does no tax on overtime apply in every state?",
      a: "Yes. The deduction is federal, so the rules, the $12,500 cap ($25,000 joint) and the $150,000 phase-out are the same in every state. What differs is state income tax: most states still tax the overtime as ordinary wages, and only some follow the federal deduction.",
    },
    {
      q: "Which states have no income tax on overtime or tips?",
      a: "Nine states levy no income tax on wages: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington and Wyoming. In those states the federal deduction is the whole benefit, because there is no state income tax to reduce.",
    },
    {
      q: "Does California follow the federal overtime deduction?",
      a: "Not automatically. California taxes overtime and tips as ordinary wages, and its return starts from federal AGI rather than federal taxable income, so the new federal deductions generally do not flow through. Check the FTB guidance for your situation.",
    },
    {
      q: "Does Texas tax overtime or tips?",
      a: "No. Texas has no state income tax on wages, so overtime and tips are not subject to Texas income tax. The federal deduction still reduces federal income tax, and federal payroll taxes still apply.",
    },
    {
      q: "Does New York tax overtime and tips?",
      a: "Yes. New York taxes overtime and tips as ordinary wages, and New York City residents also pay city income tax. The federal deduction does not change New York withholding or the state return automatically.",
    },
    {
      q: "Can my state tax overtime even if the federal government does not?",
      a: "Yes. The federal deduction only reduces federal taxable income. A state with its own income tax generally taxes the overtime unless it has adopted a matching deduction, so the state bill can be unchanged or higher.",
    },
    {
      q: "Do I need to file anything extra with my state for the deduction?",
      a: "Usually not. Most state returns start from federal AGI or federal taxable income and apply the state's own rules from there. If your state allows the deduction, it is generally handled on the state return; if it does not, there is nothing to add.",
    },
    {
      q: "Which state has the most overtime and tips search interest?",
      a: "California, by a wide margin, followed by Texas, New York, Florida and Ohio. The volume is still small outside California, which is why the detailed state rules live on this page rather than on 50 separate pages.",
    },
  ],
};

export const metadata: Metadata = standaloneMetadata(SEO);

export default function NoTaxOnOvertimeByStatePage() {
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
        <span>No Tax on Overtime by State</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">OBBBA DEDUCTIONS · TAX YEARS 2025–2028</div>
        <h1>No Tax on Overtime and Tips by State</h1>
        <p className="hero-copy">
          The federal overtime and tips deductions apply in all 50 states, but the state income tax
          does not. This table shows which states tax the pay anyway, which have no wage tax, and
          where to check the state rule. Start with the{" "}
          <a href="/no-tax-on-overtime-calculator">overtime calculator</a> or the{" "}
          <a href="/no-tax-on-tips">tips deduction guide</a> if you only need the federal number.
        </p>
      </section>

      <article className="long-seo">
        <p className="kicker">THE SHORT VERSION</p>
        <h2>One Federal Rule, Fifty State Answers</h2>
        <section>
          <p>
            The One Big Beautiful Bill Act created two federal deductions: up to $12,500 of qualified
            overtime premium ($25,000 joint) and up to $25,000 of qualified tips. Both run for tax
            years 2025 through 2028, both phase out above $150,000 of modified AGI ($300,000 joint),
            and both are claimed on Schedule 1-A. None of that changes at the state line.
          </p>
          <p>
            What changes is whether your state income tax follows the federal treatment. States that
            start from federal taxable income may pick the deduction up automatically. States that
            start from federal AGI, as California does, generally do not, because the deduction sits
            below AGI. A few states have their own matching rules. The practical result is that
            &ldquo;no tax on overtime&rdquo; can be true for federal purposes and false for state
            purposes in the same year.
          </p>
          <p>
            The table below lists every state and DC, the state income tax that applies, and the
            agency to check. It covers both overtime and tips because the state question is the same
            for both: does the state tax the pay as wages, and does it allow the federal deduction?
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">ALL STATES</p>
        <h2>No Tax on Overtime and Tips — State by State</h2>
        <section>
          <div className="table-wrap wrap">
            <table>
              <thead>
                <tr>
                  <th>State</th>
                  <th>State income tax</th>
                  <th>Overtime and tips</th>
                  <th>Check with</th>
                </tr>
              </thead>
              <tbody>
                {STATES.map((s) => (
                  <tr key={s.abbr}>
                    <td><a href={"/" + s.slug}>{s.name}</a></td>
                    <td>{s.hasStateTax ? s.taxType : "No income tax on wages"}</td>
                    <td>{s.hasStateTax ? "Taxed as ordinary wages" : "Not taxed by the state"}</td>
                    <td>{s.hasStateTax ? s.taxAgency : "No state income tax return"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            &ldquo;Taxed as ordinary wages&rdquo; means the state generally includes overtime and
            tips in state taxable income. It does not by itself answer whether the state allows the
            new federal deduction; that depends on the state&apos;s starting point and any
            decoupling legislation. The agency column is the place to confirm it.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">NO WAGE TAX</p>
        <h2>The Nine States With No Income Tax on Wages</h2>
        <section>
          <p>
            {NO_TAX.map((s) => s.name).join(", ")} levy no income tax on wages. In these states there
            is no state income tax to reduce, so the federal deduction is the whole benefit, and the
            state return does not need a matching adjustment. Payroll taxes, sales taxes and local
            taxes can still apply, and some of these states tax other kinds of income.
          </p>
          <p>
            Texas and Florida are the largest of the nine by population, and both are common searches
            for &ldquo;no tax on overtime&rdquo; because workers there hear the phrase and assume it
            is a state rule. It is not: the federal deduction applies everywhere, and in Texas and
            Florida there was never a state income tax on the overtime to begin with.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">THE BIG STATES</p>
        <h2>California, Texas, New York, Florida and Ohio</h2>
        <section>
          <p>
            <strong>California</strong> has the most search interest by far — roughly 720 a month for
            overtime and 590 for tips — and the most complicated answer. It taxes overtime and tips as
            ordinary wages, and its return starts from federal AGI, so the new federal deductions
            generally do not flow through. A California worker can claim the federal deduction and
            still owe California tax on the same pay. Check the FTB before assuming a state benefit.
          </p>
          <p>
            <strong>Texas</strong> and <strong>Florida</strong> have no state income tax on wages, so
            the federal deduction is the entire benefit. <strong>New York</strong> taxes overtime and
            tips as wages, and New York City residents pay a city income tax on top; the federal
            deduction does not change either withholding stream. <strong>Ohio</strong> also taxes the
            pay as wages, and municipal income taxes can apply depending on where you work.
          </p>
          <p>
            <strong>Washington</strong> has no income tax on wages, but it does have a capital gains
            tax and other levies, so &ldquo;no state income tax&rdquo; is about wages, not every tax.
            <strong>Pennsylvania</strong> taxes wages at a flat rate and has local earned income
            taxes; the federal deduction does not automatically change the local withholding.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">HOW TO USE THIS</p>
        <h2>What to Do With Your State&apos;s Answer</h2>
        <section>
          <p>
            First, claim the federal deduction if you qualify — that part does not depend on your
            state. Use the <a href="/no-tax-on-overtime-calculator">overtime calculator</a> or the{" "}
            <a href="/no-tax-on-tips">tips guide</a> to get the federal figure and the phase-out.
          </p>
          <p>
            Second, check the state return separately. If your state starts from federal taxable
            income and has not decoupled, the deduction may carry over. If it starts from federal AGI,
            it probably does not. Do not assume either way; the agency column above is the source.
          </p>
          <p>
            Third, do not change state withholding mid-year on the assumption that the deduction will
            apply. The federal deduction does not flow through payroll, and a state that does not
            allow it will still expect the tax.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">FAQ</p>
        <h2>No Tax on Overtime by State — Frequently Asked Questions</h2>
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
        <h2>More Overtime and Tips Tools</h2>
        <section>
          <ul className="checklist">
            <li><a href="/no-tax-on-overtime-calculator">No Tax on Overtime Calculator</a></li>
            <li><a href="/no-tax-on-overtime">No Tax on Overtime — the 2026–2028 deduction explained</a></li>
            <li><a href="/no-tax-on-tips">No Tax on Tips — the $25,000 deduction explained</a></li>
            <li><a href="/no-tax-on-overtime-vs-tips">No Tax on Overtime vs Tips</a></li>
            <li><a href="/state-paycheck-calculators">All State Paycheck Calculators</a></li>
          </ul>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
