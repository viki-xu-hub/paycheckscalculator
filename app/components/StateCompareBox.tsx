"use client";

import { useId, useMemo, useState } from "react";
import { calculatePaycheck, wholeMoney, type SupportedState } from "../lib/payroll";

export type CompareStateOption = { code: SupportedState; name: string };

const MAX_SALARY = 10_000_000;

/** One state-engine call, the same one every state page uses, kept annualised. */
function annualNet(state: SupportedState, gross: number) {
  return calculatePaycheck({ grossAnnual: gross, frequency: "biweekly", status: "single", state }).netAnnual;
}

export default function StateCompareBox({ states }: { states: CompareStateOption[] }) {
  const id = useId();
  const [stateA, setStateA] = useState<SupportedState>("CA");
  const [stateB, setStateB] = useState<SupportedState>("TX");
  const [salaryText, setSalaryText] = useState("75000");

  const salary = Math.min(MAX_SALARY, Math.max(0, Number(salaryText) || 0));
  const resultA = useMemo(() => annualNet(stateA, salary), [stateA, salary]);
  const resultB = useMemo(() => annualNet(stateB, salary), [stateB, salary]);
  const nameA = states.find(state => state.code === stateA)?.name ?? stateA;
  const nameB = states.find(state => state.code === stateB)?.name ?? stateB;
  const difference = Math.round(resultA) - Math.round(resultB);
  const higher = difference > 0 ? nameA : nameB;
  const lower = difference > 0 ? nameB : nameA;

  return (
    <section className="state-compare" aria-labelledby={`${id}-title`}>
      <div className="state-compare-head">
        <div>
          <p className="kicker">TWO-STATE COMPARISON</p>
          <h2 id={`${id}-title`}>Compare take-home pay in two states</h2>
        </div>
        <span className="state-compare-badge">2026 · single filer</span>
      </div>

      <div className="state-compare-controls">
        <label className="field" htmlFor={`${id}-a`}>
          <span>State A</span>
          <select id={`${id}-a`} value={stateA} onChange={event => setStateA(event.target.value as SupportedState)}>
            {states.map(state => <option key={state.code} value={state.code}>{state.name}</option>)}
          </select>
        </label>
        <label className="field" htmlFor={`${id}-salary`}>
          <span>Annual salary</span>
          <input
            id={`${id}-salary`}
            type="number"
            min={0}
            max={MAX_SALARY}
            step={1000}
            inputMode="numeric"
            value={salaryText}
            onChange={event => setSalaryText(event.target.value)}
          />
        </label>
        <label className="field" htmlFor={`${id}-b`}>
          <span>State B</span>
          <select id={`${id}-b`} value={stateB} onChange={event => setStateB(event.target.value as SupportedState)}>
            {states.map(state => <option key={state.code} value={state.code}>{state.name}</option>)}
          </select>
        </label>
      </div>

      <div className="state-compare-results" aria-live="polite">
        <div className="state-compare-card">
          <span>{nameA}</span>
          <strong>{wholeMoney.format(resultA)}</strong>
          <small>{wholeMoney.format(resultA / 26)} biweekly take-home</small>
        </div>
        <div className="state-compare-card">
          <span>{nameB}</span>
          <strong>{wholeMoney.format(resultB)}</strong>
          <small>{wholeMoney.format(resultB / 26)} biweekly take-home</small>
        </div>
        <div className="state-compare-delta">
          <span>Annual difference</span>
          <strong>{difference === 0 ? "$0" : `${difference > 0 ? "+" : "−"}${wholeMoney.format(Math.abs(difference))}`}</strong>
          <small>
            {difference === 0
              ? "The two take-home amounts match on this salary."
              : `${higher} keeps ${wholeMoney.format(Math.abs(difference))} more a year than ${lower}.`}
          </small>
        </div>
      </div>

      <p className="state-compare-note">
        Uses the same 2026 withholding engine as every state calculator. Single filer, no 401(k), no pre-tax benefits,
        no local tax. Change the salary to compare your own offer.
      </p>
    </section>
  );
}
