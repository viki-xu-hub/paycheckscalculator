"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import { money, money2, type FilingStatusKey } from "../lib/qualifiedDividends";
import {
  BRACKETS_2027,
  STANDARD_DEDUCTION_2027,
  STATUS_LABEL_2027,
  marginalRate2027,
  ordinaryTax2027,
} from "../lib/taxYear2027";

const ORDER: FilingStatusKey[] = ["single", "married", "separate", "head"];

function TaxBrackets2027Calculator() {
  const [statusKey, setStatusKey] = useState<FilingStatusKey>("single");
  const [income, setIncome] = useState(75000);
  const statusId = useId();
  const incomeId = useId();

  const r = useMemo(() => {
    const taxable = Math.max(0, income - STANDARD_DEDUCTION_2027[statusKey]);
    const brackets = BRACKETS_2027[statusKey];
    const slices = brackets.map(([lower, rate], i) => {
      const upper = i + 1 < brackets.length ? brackets[i + 1][0] : Infinity;
      const taxed = Math.max(0, Math.min(taxable, upper) - lower);
      return { rate, lower, upper, taxed, tax: taxed * rate };
    });
    const tax = ordinaryTax2027(taxable, statusKey);
    return {
      taxable,
      tax,
      slices: slices.filter(s => s.taxed > 0),
      marginal: marginalRate2027(taxable, statusKey),
      effective: taxable > 0 ? tax / taxable : 0,
      effectiveOnIncome: income > 0 ? tax / income : 0,
    };
  }, [statusKey, income]);

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Your 2027 income</p>
            <p>Results update instantly.</p>
          </div>
        </div>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select id={statusId} value={statusKey} onChange={e => setStatusKey(e.target.value as FilingStatusKey)}>
            {ORDER.map(key => (
              <option key={key} value={key}>{STATUS_LABEL_2027[key]}</option>
            ))}
          </select>
          <small>Your filing status on December 31, 2027 decides your brackets.</small>
        </label>

        <label className="field" htmlFor={incomeId}>
          <span>Annual income before deductions</span>
          <div className="money-input">
            <span>$</span>
            <input
              id={incomeId}
              type="number"
              min="0"
              step="1000"
              value={income}
              onChange={e => setIncome(Number(e.target.value))}
            />
          </div>
          <small>Wages, salary and other ordinary income. The {money(STANDARD_DEDUCTION_2027[statusKey])} standard deduction is subtracted first.</small>
        </label>
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">Federal income tax at 2027 rates</p>
            <p>{STATUS_LABEL_2027[statusKey]}</p>
          </div>
        </div>

        <div className="net-amount">
          <span>FEDERAL INCOME TAX</span>
          <strong>{money(r.tax)}</strong>
          <small>{money2(r.tax / 12)} a month at these rates</small>
        </div>

        <div className="breakdown">
          <div><span>Taxable income after the standard deduction</span><b>{money(r.taxable)}</b></div>
          <div><span>Marginal rate on your last dollar</span><b>{Math.round(r.marginal * 100)}%</b></div>
          <div><span>Effective rate on taxable income</span><b>{(r.effective * 100).toFixed(1)}%</b></div>
          <div><span>Effective rate on your income</span><b>{(r.effectiveOnIncome * 100).toFixed(1)}%</b></div>
        </div>

        {r.slices.length > 0 && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>
              {r.slices
                .map(s => `${Math.round(s.rate * 100)}% on ${money(s.taxed)} = ${money(s.tax)}`)
                .join(" · ")}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default withEmbed(TaxBrackets2027Calculator);
