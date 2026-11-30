import Link from "next/link";
import { calculatePaycheck, type PayFrequency, type SupportedState } from "../lib/payroll";
import {
  TAKE_HOME_DETAIL_CODES,
  TAKE_HOME_EXAMPLE_SALARY,
  TAKE_HOME_STATE_COPY,
  takeHomeFigures,
  usd0,
  usd2,
} from "../lib/takeHomePay";

type Props = {
  state: SupportedState;
  /** Override the state name when a page uses a shorter on-page label. */
  name?: string;
  /** Salary used for the worked example. Defaults to $80,000. */
  gross?: number;
  heading?: string;
};

const PERIODS: { key: PayFrequency; label: string; perYear: number }[] = [
  { key: "monthly", label: "Monthly", perYear: 12 },
  { key: "biweekly", label: "Biweekly", perYear: 26 },
  { key: "weekly", label: "Weekly", perYear: 52 },
];

/**
 * Server-rendered $80,000 worked example for a state page. It uses the same
 * calculatePaycheck engine as the calculator above, so the table cannot drift
 * away from the interactive result. Rendered only for the ten launch states.
 */
export default function TakeHomeBreakdown({ state, name, gross = TAKE_HOME_EXAMPLE_SALARY, heading }: Props) {
  if (!TAKE_HOME_DETAIL_CODES.has(state)) return null;
  const copy = TAKE_HOME_STATE_COPY[state];
  const stateName = name ?? copy.name;
  const figures = takeHomeFigures(state, gross);
  const periodRows = PERIODS.map(period => {
    const r = calculatePaycheck({ grossAnnual: gross, frequency: period.key, status: "single", state });
    return {
      ...period,
      gross: r.grossAnnual / r.periods,
      federal: r.federal / r.periods,
      fica: (r.socialSecurity + r.medicare) / r.periods,
      state: (r.stateIncomeTax + r.statePayrollPremiums) / r.periods,
      net: r.netAnnual / r.periods,
    };
  });
  const taxShare = ((gross - figures.netAnnual) / gross) * 100;
  const stateShare = (figures.totalStateCost / gross) * 100;

  return (
    <section className="seo-section text-left" id="80k-take-home">
      <p className="kicker">{copy.code} TAKE-HOME EXAMPLE · {usd0.format(gross)} SALARY</p>
      <h2>{heading ?? `${stateName} Take-Home Pay on an ${usd0.format(gross)} Salary`}</h2>
      <p className="seo-section-intro">
        Single filer, no 401(k) or other pre-tax deductions, 2026 withholding methods, standard deduction
        only. The annual, monthly, biweekly, and weekly rows all come from the same payroll engine used by
        the calculator on this page.
      </p>

      <p>
        On {usd0.format(gross)} a year, this {stateName} paycheck has {usd2.format(figures.federal)} of federal
        income tax, {usd2.format(figures.fica)} of Social Security and Medicare, and{" "}
        {usd2.format(figures.stateIncomeTax)} of {stateName} state income tax
        {figures.statePayrollPremiums > 0
          ? `, plus ${usd2.format(figures.statePayrollPremiums)} of state payroll premiums`
          : ""}
        . Take-home pay is <strong>{usd2.format(figures.netAnnual)} a year</strong>,{" "}
        <strong>{usd2.format(figures.monthlyNet)} a month</strong>, and{" "}
        <strong>{usd2.format(figures.biweeklyNet)} biweekly</strong> — a total effective tax rate of{" "}
        {taxShare.toFixed(1)}% and a {stateName} state cost of {stateShare.toFixed(1)}% of gross.
      </p>

      <h3>2026 {stateName} tax and payroll lines at {usd0.format(gross)}</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Withholding line</th>
              <th>2026 rule</th>
              <th>Annual amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Gross wages</td>
              <td>Annual salary, no pre-tax deductions</td>
              <td>{usd2.format(gross)}</td>
            </tr>
            <tr>
              <td>Federal income tax</td>
              <td>IRS 2026 percentage method, single, standard deduction</td>
              <td>−{usd2.format(figures.federal)}</td>
            </tr>
            <tr>
              <td>Social Security</td>
              <td>6.2% up to the {usd0.format(184500)} wage base</td>
              <td>−{usd2.format(figures.socialSecurity)}</td>
            </tr>
            <tr>
              <td>Medicare</td>
              <td>1.45% (plus 0.9% above {usd0.format(200000)})</td>
              <td>−{usd2.format(figures.medicare)}</td>
            </tr>
            <tr>
              <td>{stateName} income tax</td>
              <td>{copy.taxLabel}</td>
              <td>−{usd2.format(figures.stateIncomeTax)}</td>
            </tr>
            {figures.statePayrollPremiums > 0 && (
              <tr>
                <td>{stateName} payroll premiums</td>
                <td>SDI, TDI/FLI, PFL, Paid Leave, or WA Cares as applicable</td>
                <td>−{usd2.format(figures.statePayrollPremiums)}</td>
              </tr>
            )}
            <tr>
              <td>Local income tax</td>
              <td>Not included in this example; enter your city or county rate in the calculator</td>
              <td>Varies</td>
            </tr>
            <tr className="rate-total">
              <td><strong>Take-home pay</strong></td>
              <td>{taxShare.toFixed(1)}% of gross pay withheld</td>
              <td><strong>{usd2.format(figures.netAnnual)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>{usd0.format(gross)} salary by pay period: gross vs take-home</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Pay period</th>
              <th>Gross</th>
              <th>Federal</th>
              <th>FICA</th>
              <th>{stateName} tax + premiums</th>
              <th>Take-home</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Annual</td>
              <td>{usd2.format(gross)}</td>
              <td>−{usd2.format(figures.federal)}</td>
              <td>−{usd2.format(figures.fica)}</td>
              <td>−{usd2.format(figures.stateIncomeTax + figures.statePayrollPremiums)}</td>
              <td><strong>{usd2.format(figures.netAnnual)}</strong></td>
            </tr>
            {periodRows.map(row => (
              <tr key={row.key}>
                <td>{row.label} ({row.perYear} checks)</td>
                <td>{usd2.format(row.gross)}</td>
                <td>−{usd2.format(row.federal)}</td>
                <td>−{usd2.format(row.fica)}</td>
                <td>−{usd2.format(row.state)}</td>
                <td><strong>{usd2.format(row.net)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>How {stateName} withholding works</h3>
      <p>{copy.taxDetail}</p>
      {copy.context.map((paragraph, index) => <p key={index}>{paragraph}</p>)}

      <h3>Local taxes and what this example leaves out</h3>
      <p>{copy.localNote}</p>
      <p>
        This example assumes a single filer with no dependents, no 401(k), no health-insurance premium, no
        HSA or FSA, and no extra withholding. A traditional 401(k) lowers federal and most state income-tax
        wages, so net pay falls by less than the contribution. A Roth 401(k) or after-tax benefit lowers net
        pay dollar for dollar. Bonuses, commissions, and supplemental pay can be withheld at different rates.
      </p>

      <div className="tool-links">
        <Link href="/take-home-pay-calculator">
          <b>Take-Home Pay Calculator</b>
          <span>Change salary, state, filing status, and 401(k) →</span>
        </Link>
        <Link href="/take-home-pay-by-state">
          <b>Take-Home Pay by State</b>
          <span>Compare all 50 states on the same salary →</span>
        </Link>
        <Link href="/net-pay-calculator">
          <b>What Is Net Pay?</b>
          <span>Definition, formula, and gross-to-net example →</span>
        </Link>
        <Link href="/methodology">
          <b>Methodology &amp; Sources</b>
          <span>2026 federal and state withholding sources →</span>
        </Link>
      </div>

      <p className="bw-note">
        Source: {copy.sourceName}.{" "}
        <a href={copy.sourceUrl} target="_blank" rel="noopener noreferrer">
          Official withholding guidance
        </a>
        . Last updated for the 2026 tax year. The calculator is an estimate, not a pay stub.
      </p>
    </section>
  );
}
