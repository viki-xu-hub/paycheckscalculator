"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import { capitalGains, money, money2, statusByKey, type FilingStatusKey } from "../lib/qualifiedDividends";
import { capitalGainsTax } from "../lib/taxYear2026";

function CapitalGainsTaxCalculator() {
  const [statusKey, setStatusKey] = useState<FilingStatusKey>("single");
  const [ordinary, setOrdinary] = useState(60000);
  const [longTerm, setLongTerm] = useState(20000);
  const [shortTerm, setShortTerm] = useState(0);
  const statusId = useId();

  const status = statusByKey[statusKey];
  const r = useMemo(() => capitalGainsTax(ordinary, shortTerm, longTerm, status), [ordinary, shortTerm, longTerm, status]);
  const lt = Math.max(0, longTerm);
  const share = (x: number) => (lt > 0 ? (x / lt) * 100 : 0);

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Your income and gains</p>
            <p>Use taxable amounts, after deductions. Results update instantly.</p>
          </div>
        </div>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select id={statusId} value={statusKey} onChange={e => setStatusKey(e.target.value as FilingStatusKey)}>
            {capitalGains.filingStatuses.map(s => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
          <small>
            0% on long-term gains up to {money(status.zeroRateMax)} of taxable income; 15% up to{" "}
            {money(status.fifteenRateMax)}; 20% above.
          </small>
        </label>

        <NumberField
          label="Other taxable income (wages etc., after the standard deduction)"
          value={ordinary}
          setValue={setOrdinary}
        />
        <div className="split-fields">
          <NumberField label="Long-term gain (held over 1 year)" value={longTerm} setValue={setLongTerm} />
          <NumberField label="Short-term gain (1 year or less)" value={shortTerm} setValue={setShortTerm} />
        </div>
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">Federal tax on your gains</p>
            <p>{capitalGains.year} rates · {status.label}</p>
          </div>
        </div>

        <div className="net-amount">
          <span>CAPITAL GAINS TAX</span>
          <strong>{money2(r.gainTax)}</strong>
          <small>{r.effectiveOnGains.toFixed(1)}% of your gains · total taxable income {money(r.totalTaxable)}</small>
        </div>

        {lt > 0 && (
          <>
            <div className="bar">
              <span style={{ width: `${share(r.atZero)}%` }} />
              <span style={{ width: `${share(r.atFifteen)}%` }} />
              <span style={{ width: `${share(r.atTwenty)}%` }} />
            </div>
            <div className="legend">
              <span><i className="net-dot" />At 0% {share(r.atZero).toFixed(0)}%</span>
              <span><i className="tax-dot" />At 15% {share(r.atFifteen).toFixed(0)}%</span>
              <span><i className="deduction-dot" />At 20% {share(r.atTwenty).toFixed(0)}%</span>
            </div>
          </>
        )}

        <div className="breakdown">
          <div><span>Long-term gain taxed at 0%</span><b>{money2(r.atZero)}</b></div>
          <div><span>Long-term gain taxed at 15%</span><b>{money2(r.atFifteen)}</b></div>
          <div><span>Long-term gain taxed at 20%</span><b>{money2(r.atTwenty)}</b></div>
          <div><span>Tax on long-term gain</span><b>{money2(r.longTermTax)}</b></div>
          <div><span>Tax on short-term gain (ordinary rates)</span><b>{money2(r.shortTermTax)}</b></div>
          <div><span>Total federal income tax</span><b>{money2(r.taxWith)}</b></div>
        </div>

        {r.niitMayApply && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>
              Taxable income is above the {money(status.niitThreshold)} net investment income tax threshold for{" "}
              {status.label.toLowerCase()}. The 3.8% surtax is figured separately on Form 8960 from modified AGI, so it
              is not included above.
            </p>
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

export default withEmbed(CapitalGainsTaxCalculator);
