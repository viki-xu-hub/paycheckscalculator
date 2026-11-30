import { calculatePaycheck } from "../lib/payroll";

const fmt0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const netFor = (state: "TX" | "NY" | "NYC", annual: number) =>
  calculatePaycheck({ grossAnnual: annual, frequency: "biweekly", status: "single", state }).netAnnual;

/**
 * NYC-only section: the city resident tax is one rate schedule across all five
 * boroughs, so "Manhattan vs Brooklyn" is a rent question, not a tax question.
 * This is deliberately different from /biweekly/nyc-paycheck-calculator, which
 * owns the biweekly pay-period intent.
 */
export default function NYCBoroughs() {
  const rows = [65000, 90000].map(annual => ({
    annual,
    tx: netFor("TX", annual),
    ny: netFor("NY", annual),
    nyc: netFor("NYC", annual),
  }));

  return (
    <article className="long-seo">
      <p className="kicker">NYC VS NEW YORK STATE</p>
      <h2>New York City vs New York State Tax — and What the Five Boroughs Actually Change</h2>
      <section>
        <p>
          The New York City resident income tax is set by where you live, not by which borough you live in. All five
          boroughs use the same city rate schedule, which runs from 3.078% to 3.876% on top of New York State income tax.
          Moving from Queens to Brooklyn, or from the Bronx to Staten Island, does not change the city tax line on your
          paycheck. What changes is rent, commute time, and how far the same net pay stretches.
        </p>
        <p>
          That distinction is the one to keep straight when you compare an NYC paycheck with a New York State paycheck.
          A Westchester, Long Island or upstate resident who works in Manhattan pays New York State tax but no NYC
          resident tax. A city resident pays both, plus the New York Paid Family Leave contribution, even when the work
          itself is performed outside the five boroughs.
        </p>
        <div style={{ overflowX: "auto", marginTop: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #e0e7ef" }}>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600 }}>Where you live</th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600 }}>NYC resident tax</th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600 }}>NY State tax</th>
                <th style={{ textAlign: "right", padding: "8px 10px", fontWeight: 600 }}>Net at $65,000</th>
                <th style={{ textAlign: "right", padding: "8px 10px", fontWeight: 600 }}>Net at $90,000</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #e0e7ef" }}>
                <td style={{ padding: "8px 10px", fontWeight: 500 }}>Any of the five boroughs</td>
                <td style={{ padding: "8px 10px" }}>Yes, 3.078%–3.876%</td>
                <td style={{ padding: "8px 10px" }}>Yes</td>
                <td style={{ textAlign: "right", padding: "8px 10px", fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{fmt0.format(rows[0].nyc)}</td>
                <td style={{ textAlign: "right", padding: "8px 10px", fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{fmt0.format(rows[1].nyc)}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #e0e7ef", background: "rgba(0,0,0,0.02)" }}>
                <td style={{ padding: "8px 10px", fontWeight: 500 }}>New York State outside NYC</td>
                <td style={{ padding: "8px 10px" }}>No</td>
                <td style={{ padding: "8px 10px" }}>Yes</td>
                <td style={{ textAlign: "right", padding: "8px 10px", fontVariantNumeric: "tabular-nums" }}>{fmt0.format(rows[0].ny)}</td>
                <td style={{ textAlign: "right", padding: "8px 10px", fontVariantNumeric: "tabular-nums" }}>{fmt0.format(rows[1].ny)}</td>
              </tr>
              <tr>
                <td style={{ padding: "8px 10px", fontWeight: 500 }}>Texas (no state income tax)</td>
                <td style={{ padding: "8px 10px" }}>No</td>
                <td style={{ padding: "8px 10px" }}>No</td>
                <td style={{ textAlign: "right", padding: "8px 10px", fontVariantNumeric: "tabular-nums" }}>{fmt0.format(rows[0].tx)}</td>
                <td style={{ textAlign: "right", padding: "8px 10px", fontVariantNumeric: "tabular-nums" }}>{fmt0.format(rows[1].tx)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ color: "#667a8a", lineHeight: 1.7, fontSize: 13, marginTop: 12 }}>
          Single filer, standard W-4, biweekly pay, no pre-tax deductions, 2026 federal and state withholding. NYC includes
          the city resident tax and the 2026 PFL maximum. Yonkers is not modeled separately.
        </p>
      </section>
      <section>
        <h3>What the city tax costs on a paycheck</h3>
        <p>
          At $65,000 single, the NYC take-home is about {fmt0.format(rows[0].nyc)} a year, against{" "}
          {fmt0.format(rows[0].ny)} for the same salary elsewhere in New York State and {fmt0.format(rows[0].tx)} in
          Texas. The city layer is worth about {fmt2.format((rows[0].ny - rows[0].nyc) / 26)} per biweekly check at
          $65,000, and about {fmt2.format((rows[1].ny - rows[1].nyc) / 26)} at $90,000. In monthly terms, the gap between
          NYC and Texas is {fmt2.format((rows[0].tx - rows[0].nyc) / 12)} at $65,000 and{" "}
          {fmt2.format((rows[1].tx - rows[1].nyc) / 12)} at $90,000.
        </p>
        <p>
          That is the number to weigh before you compare rents. A $2,000 Manhattan apartment and a $1,700 Queens
          apartment are not $300 apart once the commute, the city tax and the rest of the budget are on the same page —
          but the city tax itself is the same in both boroughs. Run your own salary and filing status through the
          calculator above, then compare the <a href="/new-york-paycheck-calculator">New York State paycheck calculator</a>{" "}
          if you live outside the city. For the biweekly pay-period view, the{" "}
          <a href="/biweekly/nyc-paycheck-calculator">NYC biweekly paycheck calculator</a> covers 26 checks and the
          three-check months.
        </p>
      </section>
      <section>
        <h3>Manhattan, Brooklyn, Queens, the Bronx and Staten Island: what changes, what does not</h3>
        <p>
          The city income tax rate is the same across the five boroughs, so the tax line on a paycheck does not move when
          you cross a bridge. The differences that matter for a budget are rent, commute time, and local services. The
          table below is a planning frame, not a tax table: it tells you which part of the budget to check before you
          sign a lease.
        </p>
        <div style={{ overflowX: "auto", marginTop: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #e0e7ef" }}>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600 }}>Borough</th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600 }}>City income tax</th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600 }}>What changes on a budget</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Manhattan", "Same 3.078%–3.876%", "Highest rents in the city; shortest commutes from most neighborhoods; the same paycheck buys the least space."],
                ["Brooklyn", "Same 3.078%–3.876%", "Rents below Manhattan but above the outer boroughs; commute times vary widely by subway line."],
                ["Queens", "Same 3.078%–3.876%", "Lower rents than Manhattan and much of Brooklyn; longer commutes; the same city tax line."],
                ["The Bronx", "Same 3.078%–3.876%", "The lowest rents in the city; longer commutes; the same city tax line."],
                ["Staten Island", "Same 3.078%–3.876%", "Lower density and lower rents; the ferry sets the commute; the same city tax line."],
              ].map((row, i) => (
                <tr key={row[0]} style={{ borderBottom: "1px solid #e0e7ef", background: i % 2 === 0 ? "transparent" : "rgba(0,0,0,0.02)" }}>
                  <td style={{ padding: "8px 10px", fontWeight: 500 }}>{row[0]}</td>
                  <td style={{ padding: "8px 10px" }}>{row[1]}</td>
                  <td style={{ padding: "8px 10px", lineHeight: 1.6 }}>{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          If you are choosing between a city apartment and a commute from Westchester or Long Island, compare the net
          figures in the first table before the rents. The city resident tax is the one line that changes when you cross
          the city line; the borough does not change it. For a full New York State view, use the{" "}
          <a href="/new-york-paycheck-calculator">New York paycheck calculator</a>; for the 26-check view of the same city
          job, use the <a href="/biweekly/nyc-paycheck-calculator">NYC biweekly calculator</a>.
        </p>
      </section>
    </article>
  );
}
