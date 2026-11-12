"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import {
  WORKSHEET_SECTION,
  capitalGains,
  money,
  money2,
  ordinaryTax,
  statusByKey,
  taxComputationRows,
  taxTableRow,
  type FilingStatusKey,
} from "../lib/qualifiedDividends";

type Mode = "taxable" | "agi";

const pct = (r: number) => `${Math.round(r * 100)}%`;

function TaxComputationCalculator() {
  const [statusKey, setStatusKey] = useState<FilingStatusKey>("single");
  const [mode, setMode] = useState<Mode>("taxable");
  const [taxableInput, setTaxableInput] = useState(150000);
  const [agi, setAgi] = useState(166100);
  const [showBrackets, setShowBrackets] = useState(false);
  const statusId = useId();

  const status = statusByKey[statusKey];

  const r = useMemo(() => {
    const taxable = mode === "agi" ? Math.max(0, agi - status.standardDeduction) : Math.max(0, taxableInput);
    const exact = ordinaryTax(taxable, status);
    const tableRow = taxTableRow(taxable, status);
    const worksheetRow = tableRow
      ? null
      : taxComputationRows(status).find(row => taxable >= row.from && (row.to === null || taxable <= row.to)) ?? null;
    const tax = tableRow ? tableRow.tax : exact;

    let marginal = status.brackets[0][1];
    for (const [lower, rate] of status.brackets) if (taxable > lower) marginal = rate;

    const slices = status.brackets.map(([lower, rate], i) => {
      const upper = i + 1 < status.brackets.length ? status.brackets[i + 1][0] : Infinity;
      const amount = Math.max(0, Math.min(taxable, upper) - lower);
      return { lower, upper, rate, amount, tax: amount * rate };
    });

    return {
      taxable,
      exact,
      tableRow,
      worksheetRow,
      tax,
      marginal,
      effective: taxable > 0 ? (tax / taxable) * 100 : 0,
      slices,
    };
  }, [mode, agi, taxableInput, status]);

  const section = WORKSHEET_SECTION[statusKey];
  const w = r.worksheetRow;

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Your return</p>
            <p>Filing status and taxable income. Results update instantly.</p>
          </div>
        </div>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select id={statusId} value={statusKey} onChange={e => setStatusKey(e.target.value as FilingStatusKey)}>
            {capitalGains.filingStatuses.map(s => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
          <small>Uses Section {section} of the worksheet.</small>
        </label>

        <div className="field">
          <span>Start from</span>
          <div className="frequency-grid" role="group" aria-label="Start from">
            <button type="button" aria-pressed={mode === "taxable"} className={mode === "taxable" ? "active" : ""} onClick={() => setMode("taxable")}>
              Taxable income<small>Form 1040 line 15</small>
            </button>
            <button type="button" aria-pressed={mode === "agi"} className={mode === "agi" ? "active" : ""} onClick={() => setMode("agi")}>
              AGI<small>Subtracts standard deduction</small>
            </button>
          </div>
        </div>

        {mode === "taxable" ? (
          <NumberField label="Taxable income (Form 1040, line 15)" value={taxableInput} setValue={setTaxableInput} />
        ) : (
          <>
            <NumberField label="Adjusted gross income (Form 1040, line 11)" value={agi} setValue={setAgi} />
            <div className="result-note">
              <span>ⓘ</span>
              <p>
                Minus the {capitalGains.year} standard deduction of {money(status.standardDeduction)} for{" "}
                {status.label.toLowerCase()} gives taxable income of <strong>{money(r.taxable)}</strong>. If you
                itemize, enter taxable income directly instead.
              </p>
            </div>
          </>
        )}
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">Tax for Form 1040 line 16</p>
            <p>{capitalGains.year} rates · {status.label}</p>
          </div>
        </div>

        <div className="net-amount">
          <span>{w ? `WORKSHEET SECTION ${section}` : "FROM THE TAX TABLE"}</span>
          <strong>{money2(r.tax)}</strong>
          <small>
            {w
              ? `${pct(r.marginal)} bracket · ${r.effective.toFixed(2)}% of taxable income`
              : `Under $100,000, so the Tax Table applies, not the worksheet`}
          </small>
        </div>

        {w ? (
          <div className="breakdown">
            <div><span>(a) Taxable income</span><b>{money2(r.taxable)}</b></div>
            <div><span>(b) Multiplication amount</span><b>× {w.rate.toFixed(2)}</b></div>
            <div><span>(c) (a) × (b)</span><b>{money2(r.taxable * w.rate)}</b></div>
            <div><span>(d) Subtraction amount</span><b>{money2(w.subtraction)}</b></div>
            <div><span>Tax: (c) − (d)</span><b>{money2(r.tax)}</b></div>
          </div>
        ) : (
          r.tableRow && (
            <div className="breakdown">
              <div><span>Tax Table row</span><b>{money(r.tableRow.from)} – {money(r.tableRow.to)}</b></div>
              <div><span>Tax Table amount</span><b>{money2(r.tableRow.tax)}</b></div>
              <div><span>Exact rate-schedule tax</span><b>{money2(r.exact)}</b></div>
              <div><span>Marginal bracket</span><b>{pct(r.marginal)}</b></div>
              <div><span>Effective rate on taxable income</span><b>{r.effective.toFixed(2)}%</b></div>
            </div>
          )
        )}

        <div className="result-note">
          <span>ⓘ</span>
          <button type="button" className="note-toggle" aria-expanded={showBrackets} onClick={() => setShowBrackets(o => !o)}>
            {showBrackets ? "Hide bracket-by-bracket tax" : "Show bracket-by-bracket tax"}
          </button>
        </div>

        {showBrackets && (
          <div className="table-wrap" role="note">
            <table>
              <thead><tr><th>Bracket</th><th>Income in bracket</th><th>Tax</th></tr></thead>
              <tbody>
                {r.slices.filter(s => s.amount > 0).map(s => (
                  <tr key={s.lower}>
                    <td>{pct(s.rate)}</td>
                    <td>{money2(s.amount)}</td>
                    <td>{money2(s.tax)}</td>
                  </tr>
                ))}
                <tr className="rate-total"><td>Total</td><td>{money2(r.taxable)}</td><td>{money2(r.exact)}</td></tr>
              </tbody>
            </table>
          </div>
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
        <input id={id} type="number" min="0" step="500" value={value} onChange={e => setValue(Number(e.target.value))} />
      </div>
    </label>
  );
}

export default withEmbed(TaxComputationCalculator);
