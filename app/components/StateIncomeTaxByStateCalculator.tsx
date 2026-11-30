"use client";

import { useId, useMemo, useState } from "react";
import { withEmbed } from "./EmbedFrame";
import type { FilingStatus, SupportedState } from "../lib/payroll";
import {
  STATE_INCOME_TAX_EXAMPLE,
  STATE_INCOME_TAX_STATES,
  effectiveStateIncomeTaxRate,
  marginalStateIncomeTaxRate,
  stateIncomeTaxFor,
} from "../lib/stateIncomeTax50";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const STATUS_OPTIONS: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "married", label: "Married filing jointly" },
  { value: "head", label: "Head of household" },
];

/**
 * State-only income tax calculator. The state is the first input because the
 * page's job is to answer "what does my state take?", not the full paycheck
 * question (that stays on /take-home-pay-calculator).
 */
function StateIncomeTaxByStateCalculator() {
  const [state, setState] = useState<SupportedState>("CA");
  const [income, setIncome] = useState(STATE_INCOME_TAX_EXAMPLE);
  const [status, setStatus] = useState<FilingStatus>("single");
  const stateId = useId();
  const incomeId = useId();
  const statusId = useId();

  const row = STATE_INCOME_TAX_STATES.find(item => item.abbr === state) ?? STATE_INCOME_TAX_STATES[0];

  const result = useMemo(() => {
    const safeIncome = Math.max(0, income || 0);
    const tax = stateIncomeTaxFor(state, safeIncome, status);
    return {
      safeIncome,
      tax,
      marginal: marginalStateIncomeTaxRate(state, safeIncome, status),
      effective: effectiveStateIncomeTaxRate(state, safeIncome, status),
    };
  }, [state, income, status]);

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Your state and income</p>
            <p>Pick a state and enter annual wages. Results update instantly.</p>
          </div>
        </div>

        <label className="field" htmlFor={stateId}>
          <span>State</span>
          <select
            id={stateId}
            value={state}
            onChange={event => setState(event.target.value as SupportedState)}
          >
            {STATE_INCOME_TAX_STATES.map(item => (
              <option key={item.abbr} value={item.abbr}>
                {item.name}
              </option>
            ))}
          </select>
          <small>{row.taxType}</small>
        </label>

        <label className="field" htmlFor={incomeId}>
          <span>Annual income</span>
          <div className="money-input">
            <span>$</span>
            <input
              id={incomeId}
              type="number"
              min="0"
              step="1000"
              value={income}
              onChange={event => setIncome(Number(event.target.value))}
            />
          </div>
          <small>Gross wages before federal income tax, FICA, or pre-tax benefits.</small>
        </label>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select
            id={statusId}
            value={status}
            onChange={event => setStatus(event.target.value as FilingStatus)}
          >
            {STATUS_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <small>Used for the state&apos;s standard deduction, exemption, or rate schedule.</small>
        </label>

        {!row.hasStateTax ? (
          <div className="result-note" style={{ background: "#f0faf3", color: "#2e7d4a" }}>
            <span>★</span>
            <p>
              {row.name} does not tax wage income, so the state income tax on this page is $0. You still pay
              federal income tax and FICA, and {row.name} may withhold separate payroll premiums.
            </p>
          </div>
        ) : (
          <div className="result-note" style={{ background: "#f0f6fa", color: "#5f7485" }}>
            <span>ⓘ</span>
            <p>
              This is state income tax only. State payroll premiums such as SDI, TDI, FLI, Paid Leave, and
              WA Cares, plus city and county income taxes, are not included.
            </p>
          </div>
        )}
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">Your state income tax</p>
            <p>2026 estimate · {STATUS_OPTIONS.find(option => option.value === status)?.label}</p>
          </div>
        </div>

        <div className="net-amount">
          <span>{row.name.toUpperCase()} STATE INCOME TAX</span>
          <strong>{usd2.format(result.tax)}</strong>
          <small>
            {result.effective.toFixed(2)}% effective rate · {usd2.format(result.tax / 12)} a month
          </small>
        </div>

        <div className="breakdown">
          <div>
            <span>State income tax</span>
            <b>{usd2.format(result.tax)}</b>
          </div>
          <div>
            <span>Marginal rate</span>
            <b>{result.marginal.toFixed(2)}%</b>
          </div>
          <div>
            <span>Effective rate</span>
            <b>{result.effective.toFixed(2)}%</b>
          </div>
          <div>
            <span>Income after state tax</span>
            <b>{usd.format(Math.max(0, result.safeIncome - result.tax))}</b>
          </div>
        </div>

        <div className="result-note">
          <span>ⓘ</span>
          <p>
            State tax is calculated on annual wages with no dependents, itemized deductions, or local tax.
            Your paycheck withholds part of this amount each pay period; a mid-year filing can still produce
            a refund or a balance due.
          </p>
        </div>
      </section>
    </div>
  );
}

export default withEmbed(StateIncomeTaxByStateCalculator);
