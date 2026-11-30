import type { Metadata } from "next";
import StateCompareBox from "../components/StateCompareBox";
import statesData from "../data/states.json";
import { takeHomeFigures, usd0 } from "../lib/takeHomePay";
import type { SupportedState } from "../lib/payroll";
import { NATIONAL_SITUATION_KINDS, nationalSituationPath } from "../lib/nationalSituations";
import { SITUATION_HUB_STATES, SITUATION_LABEL, situationPath } from "../lib/stateSituations";

export const metadata: Metadata = {
  title: "State Paycheck Calculators — Compare Take-Home Pay by State (2026)",
  description:
    "Browse free paycheck calculators by state and city. Estimate federal, FICA, state, local, and pre-tax deductions.",
  alternates: { canonical: "/state-paycheck-calculators" },
};

const GROSS = 75000;

type DirectoryRow = {
  name: string;
  abbr: SupportedState;
  slug: string;
  taxType: string;
  net: number;
};

// 50 states plus DC. New York City is a city engine, not a state row; it is
// linked in the note under the table so the directory still reaches all 52 pages.
const stateRows: DirectoryRow[] = statesData
  .filter(state => state.abbr !== "NYC")
  .map(state => {
    const figures = takeHomeFigures(state.abbr as SupportedState, GROSS, "single");
    return {
      name: state.name,
      abbr: state.abbr as SupportedState,
      slug: state.slug,
      taxType: state.taxType,
      net: Math.round(figures.netAnnual),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const compareStates = stateRows.map(row => ({ code: row.abbr, name: row.name }));

const sortedNets = stateRows.map(row => row.net).sort((a, b) => a - b);
const median =
  sortedNets.length % 2 === 1
    ? sortedNets[(sortedNets.length - 1) / 2]
    : (sortedNets[sortedNets.length / 2 - 1] + sortedNets[sortedNets.length / 2]) / 2;

const signedUSD = (value: number) =>
  Math.round(value) === 0 ? "$0" : `${value > 0 ? "+" : "−"}${usd0.format(Math.abs(value))}`;

export default function Directory() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="/">
          <span className="brand-mark">★</span>
          <span>Paycheck <b>Atlas</b></span>
        </a>
        <nav>
          <a href="/">National calculator</a>
          <a href="/hourly-paycheck-calculator">Hourly</a>
          <a href="/methodology">Methodology</a>
          <a href="/contact">Contact</a>
        </nav>
      </header>

      <section className="directory">
        <p className="kicker">PAYCHECK TOOLS BY LOCATION</p>
        <h1>State Paycheck Calculators</h1>

        <StateCompareBox states={compareStates} />

        <p>
          All 52 location calculator pages are available for search indexing and use source-backed 2026 withholding
          engines. State-specific fields appear where an elected rate, withholding code, paycheck date, county rate,
          city rate, or local rate is needed.
        </p>
        <p>
          Updated for 2026 rate cuts: the <a className="text-link" href="/arkansas-paycheck-calculator">Arkansas paycheck calculator</a> now
          applies the 3.7% top rate retroactive to January 1, with worked $50,000 and $80,000 take-home examples.
        </p>
        <p>
          Want the same salary compared across every state? Start with the{" "}
          <a className="text-link" href="/take-home-pay-by-state">take-home pay by state</a> table, or enter your own
          numbers in the <a className="text-link" href="/take-home-pay-calculator">take-home pay calculator</a>.
        </p>
        <p>
          Need the state income-tax layer on its own? The{" "}
          <a className="text-link" href="/state-income-tax-calculator">state income tax calculator</a> shows state tax,
          marginal rate, and effective rate for all 50 states, without federal withholding or FICA mixed in.
        </p>

        <div className="table-wrap stack state-directory-table">
          <table aria-label={`Take-home pay on ${usd0.format(GROSS)} by state`}>
            <thead>
              <tr>
                <th scope="col">State</th>
                <th scope="col">State income tax rate</th>
                <th scope="col">Take-home on {usd0.format(GROSS)}</th>
                <th scope="col">vs. national median</th>
              </tr>
            </thead>
            <tbody>
              {stateRows.map(row => {
                const delta = row.net - median;
                return (
                  <tr key={row.abbr}>
                    <td data-label="State">
                      <a className="text-link" href={`/${row.slug}`}>{row.name}</a>
                    </td>
                    <td data-label="State income tax rate">{row.taxType}</td>
                    <td data-label={`Take-home on ${usd0.format(GROSS)}`}>
                      <strong>{usd0.format(row.net)}</strong>
                    </td>
                    <td
                      data-label="vs. national median"
                      className={delta > 0 ? "delta-up" : delta < 0 ? "delta-down" : undefined}
                    >
                      {signedUSD(delta)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="state-table-note">
          Single filer, {usd0.format(GROSS)} gross, no 401(k), no health premium, no dependents, full year with one
          employer. Federal income tax and FICA are the same in every row; the differences come from state income tax
          and state payroll premiums. Local city and county taxes are excluded. The median is the middle of the{" "}
          {stateRows.length} take-home figures above, so a positive number means more take-home than the median and a
          negative number means less. New York City is a city, not a state, so it is not a row; its resident tax is
          modeled by the <a className="text-link" href="/nyc-paycheck-calculator">NYC paycheck calculator</a>.
        </p>
      </section>

      <article className="long-seo">
        <p className="kicker">NINE STATES, ZERO WAGE TAX</p>
        <h2>The 9 States With No State Income Tax (and How Cross-Border Commuting Works)</h2>
        <section>
          <p>
            Nine states do not tax wage income in 2026: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee,
            Texas, Washington, and Wyoming. Their state income tax rate is 0%, and the take-home column above reflects
            that. A zero income tax is not always a zero state deduction. Washington withholds Paid Leave and WA Cares
            premiums, Alaska withholds employee unemployment insurance, and New Hampshire has no wage tax but a separate
            interest-and-dividends tax that does not touch wages. Those payroll lines are why a Washington paycheck can
            still be slightly smaller than a Texas paycheck at the same salary.
          </p>
          <p>
            Cross-border commuting adds a second state to the math. As a rule, a state can tax wages for work physically
            performed there, so a New Jersey resident who drives into New York owes New York tax on those days.
            Reciprocal agreements — New Jersey and Pennsylvania, Maryland, Virginia and DC, Ohio with Kentucky, Indiana,
            Michigan, West Virginia and Pennsylvania, Wisconsin and Illinois, for example — let commuters keep their
            home-state withholding. Where no agreement exists, the home state usually gives a credit for tax paid to the
            work state, which prevents double taxation but may not erase the difference. New York, Connecticut,
            Pennsylvania, Delaware, and Nebraska also apply a convenience-of-the-employer rule that can keep
            telecommuting days taxable in the employer&apos;s state, so a day count and both states&apos; nonresident
            rules matter more than the address on your W-2.
          </p>
        </section>
      </article>

      <article className="long-seo">
        <p className="kicker">REMOTE WORK AND MOVING</p>
        <h2>Remote Work and Moving: What Happens to Your Paycheck</h2>
        <section>
          <p>
            Remote work does not create a tax-free state. Your state of residence can tax your wages even when your
            employer is elsewhere, and the state where you physically sit is generally the state where the work is
            done. If you move mid-year, you normally file part-year resident returns in both states and allocate salary
            by where you worked and lived; most states give a credit for tax paid to the other. Update your address and
            state withholding form with payroll as soon as the move is final, because withholding tables lag and a wrong
            state code can leave you underpaid at filing time. The convenience rules above are the main exception: if you
            work remotely for a New York, Connecticut, Pennsylvania, Delaware, or Nebraska employer, your home state may
            not be able to fully displace the employer state&apos;s tax.
          </p>
          <p>
            Beyond income tax, moving changes the payroll lines that are easy to miss. California SDI, New Jersey
            TDI/FLI, Washington Paid Leave and WA Cares, Massachusetts PFML, Oregon Paid Leave, and Colorado FAMLI are
            state premiums, not income tax, and they follow the state of employment. Local taxes can change too: New
            York City and Yonkers residents, Philadelphia, Detroit, Ohio municipalities, Indiana counties, and Maryland
            counties all add a local withholding line. The table above excludes local taxes, so use the two-state box
            for the state-level comparison, then open the state page for the city or county rate that applies to your
            address.
          </p>
        </section>
      </article>

      <section className="directory">
        <p className="kicker">BONUS, DEPENDENTS AND CHILD SUPPORT</p>
        <h2>Paycheck Calculators for Specific Situations</h2>
        <p>
          When a bonus, children on your W-4, or a child support order changes your check, start with the all-state
          calculator for that situation or go straight to your state&apos;s page.
        </p>
        <div className="location-grid">
          {NATIONAL_SITUATION_KINDS.map(kind => (
            <a key={kind} href={nationalSituationPath(kind)}>
              <b>Paycheck Calculator {SITUATION_LABEL[kind]}</b>
              <span>All states, one calculator →</span>
            </a>
          ))}
          {NATIONAL_SITUATION_KINDS.flatMap(kind =>
            SITUATION_HUB_STATES.map(state => (
              <a key={`${state.slug}-${kind}`} href={situationPath(state.slug, kind)}>
                <b>{state.name} Paycheck Calculator {SITUATION_LABEL[kind]}</b>
                <span>{state.code} {SITUATION_LABEL[kind].replace("With ", "").toLowerCase()} →</span>
              </a>
            )),
          )}
        </div>
      </section>

      <footer>
        <a className="brand" href="/">
          <span className="brand-mark">★</span>
          <span>Paycheck <b>Atlas</b></span>
        </a>
        <p>Independent educational paycheck estimates.</p>
        <p className="disclaimer"><a href="/methodology">Methodology</a> · <a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/disclaimer">Disclaimer</a> · <a href="/privacy">Privacy Policy</a> · <a href="/partners">Partners</a></p>
      </footer>
    </main>
  );
}
