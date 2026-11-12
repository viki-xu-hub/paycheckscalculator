"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import {
  capitalGains,
  money,
  money2,
  ordinaryTax,
  statusByKey,
  taxTableRow,
  type FilingStatusKey,
} from "../lib/qualifiedDividends";

const ORDER: FilingStatusKey[] = ["single", "married", "separate", "head"];
const SHORT: Record<FilingStatusKey, string> = {
  single: "Single",
  married: "Married jointly",
  separate: "Married separately",
  head: "Head of household",
};

function TaxTableLookup() {
  const [statusKey, setStatusKey] = useState<FilingStatusKey>("single");
  const [income, setIncome] = useState(53900);
  const statusId = useId();
  const status = statusByKey[statusKey];

  const r = useMemo(() => {
    const row = taxTableRow(income, status);
    if (!row) return { row: null, nearby: [], overTax: ordinaryTax(income, status) };
    const width = row.to - row.from;
    const nearby = [];
    for (let k = -5; k <= 5; k++) {
      const from = row.from + k * width;
      if (from < 0 || from >= 100000) continue;
      const cells = ORDER.map(key => taxTableRow(from, statusByKey[key])!);
      // Narrow rows at the bottom of the table have different widths; skip neighbours that land mid-row.
      if (cells[0].from !== from) continue;
      nearby.push({ from, to: cells[0].to, taxes: cells.map(c => c.tax) });
    }
    return { row, nearby, overTax: 0 };
  }, [income, status]);

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Look up your row</p>
            <p>Taxable income from Form 1040 line 15.</p>
          </div>
        </div>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select id={statusId} value={statusKey} onChange={e => setStatusKey(e.target.value as FilingStatusKey)}>
            {capitalGains.filingStatuses.map(s => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </label>

        <NumberField label="Taxable income (Form 1040, line 15)" value={income} setValue={setIncome} />

        {r.row && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>
              Your row reads &ldquo;at least {money(r.row.from)} but less than {money(r.row.to)}&rdquo;. Go across to
              the {SHORT[statusKey].toLowerCase()} column.
            </p>
          </div>
        )}
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">{capitalGains.year} Tax Table result</p>
            <p>{status.label}</p>
          </div>
        </div>

        {r.row ? (
          <>
            <div className="net-amount">
              <span>YOUR TAX IS</span>
              <strong>{money2(r.row.tax)}</strong>
              <small>Enter this on Form 1040 line 16 if you have no qualified dividends or capital gains</small>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>At least</th>
                    <th>But less than</th>
                    {ORDER.map(k => <th key={k}>{SHORT[k]}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {r.nearby.map(n => (
                    <tr key={n.from} className={n.from === r.row!.from ? "rate-total" : undefined}>
                      <td>{money(n.from)}</td>
                      <td>{money(n.to)}</td>
                      {n.taxes.map((t, i) => <td key={ORDER[i]}>{money(t)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="net-amount">
              <span>OVER THE TAX TABLE</span>
              <strong>{money2(r.overTax)}</strong>
              <small>$100,000 or more: the Tax Computation Worksheet applies</small>
            </div>
            <div className="result-note">
              <span>ⓘ</span>
              <p>
                The Tax Table stops at $100,000. This figure uses the {capitalGains.year} rate schedule;{" "}
                <a className="text-link" href="/tax-computation-worksheet">see the Tax Computation Worksheet</a> for
                the row-by-row method.
              </p>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function NumberField({ label, value, setValue }: { label: string; value: number; setValue: (v: number) => void }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <div className="money-input">
        <span>$</span>
        <input id={id} type="number" min="0" step="50" value={value} onChange={e => setValue(Number(e.target.value))} />
      </div>
    </label>
  );
}

export default withEmbed(TaxTableLookup);
