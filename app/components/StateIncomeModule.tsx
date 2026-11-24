import { incomeCopy } from "../content/incomeCalculator";

/**
 * State-level "income calculator" module. Every state paycheck calculator page carries one
 * so the page can answer "<state> income calculator" and "annual income calculator <state>"
 * without a separate page. Gross conversion only — the after-tax tool is the calculator above.
 */

const HOURS_PER_YEAR = 2080;
const SALARY_ROWS = [40000, 50000, 60000, 75000, 100000];
const HOURLY_ROWS = [15, 20, 25, 30, 40];

const st = incomeCopy.state;

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1000 && n % 1 !== 0 ? 2 : 0 }).format(n);

export default function StateIncomeModule({ name, short, noTax }: { name: string; short: string; noTax?: boolean }) {
  const fill = (text: string) => text.split("{state}").join(name).split("{short}").join(short);
  const body = noTax ? st.noTax : st.taxed;

  return (
    <article className="long-seo">
      <p className="kicker">{st.kicker}</p>
      <h2>{fill(st.h2)}</h2>
      <section>
        <p>{fill(body.p1)}</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {st.tables.salary.map((header) => (
                  <th key={header}>{header}</th>
                ))}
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
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {st.tables.hourly.map((header) => (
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
        <p>
          {fill(body.p2)}{" "}
          <a href="/income-calculator">Open the full income calculator</a>.
        </p>
      </section>
    </article>
  );
}
