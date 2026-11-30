import { takeHomeFigures, usd0, usd2 } from "../lib/takeHomePay";

/**
 * New York City resident tax, rendered as an in-page difference on the New York
 * State page. Kept as a sibling of TakeHomeBreakdown so the state page does not
 * need a second full calculator component and no separate NYC URL is required.
 */
export default function NYCIncomeTaxComparison() {
  const stateOnly = takeHomeFigures("NY", 80000);
  const city = takeHomeFigures("NYC", 80000);
  const cityTax = city.stateIncomeTax - stateOnly.stateIncomeTax;
  const annualDifference = stateOnly.netAnnual - city.netAnnual;

  return (
    <section className="seo-section text-left" id="nyc-take-home">
      <p className="kicker">NEW YORK CITY DIFFERENCE</p>
      <h2>New York City Resident Tax at $80,000</h2>
      <p className="seo-section-intro">
        New York City residents pay the same New York State income tax as everyone else in the state, plus a city
        resident income tax. The city line is the difference between a Manhattan or Brooklyn paycheck and the same
        salary in Yonkers, Long Island, or upstate New York. It is shown here as an in-page difference, not as a
        separate calculator page.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Residence</th>
              <th>NY State income tax</th>
              <th>NYC city tax</th>
              <th>Paid Family Leave</th>
              <th>Take-home / year</th>
              <th>Monthly</th>
              <th>Biweekly</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>New York State only</td>
              <td>−{usd2.format(stateOnly.stateIncomeTax)}</td>
              <td>$0.00</td>
              <td>−{usd2.format(stateOnly.statePayrollPremiums)}</td>
              <td><strong>{usd2.format(stateOnly.netAnnual)}</strong></td>
              <td>{usd2.format(stateOnly.monthlyNet)}</td>
              <td>{usd2.format(stateOnly.biweeklyNet)}</td>
            </tr>
            <tr>
              <td>New York City resident</td>
              <td>−{usd2.format(city.stateIncomeTax - cityTax)}</td>
              <td>−{usd2.format(cityTax)}</td>
              <td>−{usd2.format(city.statePayrollPremiums)}</td>
              <td><strong>{usd2.format(city.netAnnual)}</strong></td>
              <td>{usd2.format(city.monthlyNet)}</td>
              <td>{usd2.format(city.biweeklyNet)}</td>
            </tr>
            <tr className="rate-total">
              <td><strong>NYC difference</strong></td>
              <td>—</td>
              <td><strong>−{usd0.format(cityTax)}</strong></td>
              <td>—</td>
              <td><strong>−{usd0.format(annualDifference)}</strong></td>
              <td>−{usd0.format(stateOnly.monthlyNet - city.monthlyNet)}</td>
              <td>−{usd0.format(stateOnly.biweeklyNet - city.biweeklyNet)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        At {usd0.format(80000)}, the city resident tax is about {usd2.format(cityTax)} a year, or{" "}
        {usd2.format(cityTax / 12)} a month and {usd2.format(cityTax / 26)} per biweekly check. That is why the same
        New York salary can deposit about {usd0.format(annualDifference)} less a year in New York City than in
        Yonkers or Long Island. The calculator above includes a New York City resident option; select it to apply the
        city table to your own salary.
      </p>
    </section>
  );
}
