/**
 * State-level "income calculator" module. Every state paycheck calculator page carries one
 * so the page can answer "<state> income calculator" and "annual income calculator <state>"
 * without a separate page. Gross conversion only — the after-tax tool is the calculator above.
 */

const HOURS_PER_YEAR = 2080;
const SALARY_ROWS = [40000, 50000, 60000, 75000, 100000];
const HOURLY_ROWS = [15, 20, 25, 30, 40];

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1000 && n % 1 !== 0 ? 2 : 0 }).format(n);

export default function StateIncomeModule({ name, short, noTax }: { name: string; short: string; noTax?: boolean }) {
  const article = /^[AEIOU]/i.test(name) ? "an" : "a";
  return (
    <article className="long-seo">
      <p className="kicker">INCOME CONVERSION</p>
      <h2>Income Calculator for {name}</h2>
      <section>
        <p>
          This income calculator for {name} turns {article} {name} salary or hourly wage into the pay period you need —
          hourly, daily, weekly, biweekly, semimonthly, monthly or annual. Every figure is gross pay, so the {short}{" "}
          numbers follow the same maths as any other state; {noTax
            ? `${name} has no state income tax on wages, so gross pay is also the state taxable wage.`
            : `what changes in ${name} is the state income tax withheld on top of federal tax and FICA, which the calculator above estimates.`}{" "}
          Treat these as the pre-tax numbers you would use to compare offers, set a budget or check a pay stub.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Annual salary</th>
                <th>Monthly</th>
                <th>Biweekly (26)</th>
                <th>Weekly (52)</th>
                <th>Hourly (2,080 h)</th>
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
                <th>Hourly wage</th>
                <th>Weekly (40 h)</th>
                <th>Biweekly (80 h)</th>
                <th>Monthly average</th>
                <th>Annual (2,080 h)</th>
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
          Working from {article} {name} pay stub? Multiply the gross check by 26 for biweekly pay or by 24 for semimonthly
          pay to annualise it, then divide by 2,080 for the hourly equivalent. Overtime hours are paid at 1.5× the regular
          rate above 40 hours a week and are not included in these rows. For a full conversion of any amount, including
          overtime, bonuses and 1099 gross income, use the{" "}
          <a className="text-link" href="/income-calculator">income calculator</a>.
        </p>
      </section>
    </article>
  );
}
