"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import {
  capitalGains,
  money2,
  statusByKey,
  taxOnCapitalGain,
  type FilingStatusKey,
} from "../lib/qualifiedDividends";

function CapitalGainSaleTaxCalculator() {
  const [statusKey, setStatusKey] = useState<FilingStatusKey>("single");
  const [income, setIncome] = useState(75000);
  const [gain, setGain] = useState(20000);
  const [longTerm, setLongTerm] = useState(true);
  const statusId = useId();
  const holdingId = useId();

  const status = statusByKey[statusKey];

  const r = useMemo(() => {
    const lt = taxOnCapitalGain(income, gain, true, status);
    const st = taxOnCapitalGain(income, gain, false, status);
    const chosen = longTerm ? lt : st;
    const g = Math.max(0, gain);
    return {
      chosen,
      other: longTerm ? st : lt,
      rate: g > 0 ? (chosen.taxOnGain / g) * 100 : 0,
      rateWithNiit: g > 0 ? ((chosen.taxOnGain + chosen.niit) / g) * 100 : 0,
      keep: g - chosen.taxOnGain - chosen.niit,
    };
  }, [income, gain, longTerm, status]);

  const { chosen } = r;
  const slices = chosen.atZero + chosen.atFifteen + chosen.atTwenty;
  const share = (x: number) => (slices > 0 ? (x / slices) * 100 : 0);
  const difference = Math.abs(r.other.taxOnGain - chosen.taxOnGain);

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Your sale</p>
            <p>Four answers. Results update instantly.</p>
          </div>
        </div>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select id={statusId} value={statusKey} onChange={e => setStatusKey(e.target.value as FilingStatusKey)}>
            {capitalGains.filingStatuses.map(s => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
          <small>Standard deduction of {money2(status.standardDeduction)} is applied automatically.</small>
        </label>

        <NumberField
          label="Other income for the year (wages, pension, interest)"
          value={income}
          setValue={setIncome}
          hint="Before the standard deduction. Leave out the gain itself."
        />
        <NumberField
          label="Capital gain (sale price minus what you paid)"
          value={gain}
          setValue={setGain}
          hint="Include purchase fees and improvements in what you paid."
        />

        <label className="field" htmlFor={holdingId}>
          <span>How long did you own it?</span>
          <select id={holdingId} value={longTerm ? "long" : "short"} onChange={e => setLongTerm(e.target.value === "long")}>
            <option value="long">More than one year (long-term)</option>
            <option value="short">One year or less (short-term)</option>
          </select>
          <small>
            {longTerm
              ? `Taxed at 0%, 15% or 20%. The 0% rate runs to ${money2(status.zeroRateMax)} of taxable income.`
              : "Taxed as ordinary income at your regular bracket, 10% to 37%."}
          </small>
        </label>
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">Federal tax on this gain</p>
            <p>{capitalGains.year} rates · {status.label} · {longTerm ? "long-term" : "short-term"}</p>
          </div>
        </div>

        <div className="net-amount">
          <span>TAX ON YOUR GAIN</span>
          <strong>{money2(chosen.taxOnGain + chosen.niit)}</strong>
          <small>
            {r.rateWithNiit.toFixed(1)}% of the gain · you keep {money2(Math.max(0, r.keep))}
          </small>
        </div>

        {longTerm && slices > 0 && (
          <>
            <div className="bar">
              <span style={{ width: `${share(chosen.atZero)}%` }} />
              <span style={{ width: `${share(chosen.atFifteen)}%` }} />
              <span style={{ width: `${share(chosen.atTwenty)}%` }} />
            </div>
            <div className="legend">
              <span><i className="net-dot" />At 0% {share(chosen.atZero).toFixed(0)}%</span>
              <span><i className="tax-dot" />At 15% {share(chosen.atFifteen).toFixed(0)}%</span>
              <span><i className="deduction-dot" />At 20% {share(chosen.atTwenty).toFixed(0)}%</span>
            </div>
          </>
        )}

        <div className="breakdown">
          {longTerm && (
            <>
              <div><span>Gain taxed at 0%</span><b>{money2(chosen.atZero)}</b></div>
              <div><span>Gain taxed at 15%</span><b>{money2(chosen.atFifteen)}</b></div>
              <div><span>Gain taxed at 20%</span><b>{money2(chosen.atTwenty)}</b></div>
            </>
          )}
          <div><span>Income tax caused by the gain</span><b>{money2(chosen.taxOnGain)}</b></div>
          <div><span>3.8% net investment income tax</span><b>{money2(chosen.niit)}</b></div>
          <div><span>Taxable income including the gain</span><b>{money2(chosen.taxableIncome)}</b></div>
          <div><span>Total federal income tax for the year</span><b>{money2(chosen.totalTax)}</b></div>
        </div>

        {Math.max(0, gain) > 0 && difference >= 1 && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>
              {longTerm
                ? `Sold within a year, the same gain would cost ${money2(r.other.taxOnGain)} in income tax — ${money2(difference)} more.`
                : `Held for more than a year, the same gain would cost ${money2(r.other.taxOnGain)} in income tax — ${money2(difference)} less.`}
            </p>
          </div>
        )}

        {chosen.niit > 0 && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>
              Income plus the gain is above the {money2(status.niitThreshold)} threshold for{" "}
              {status.label.toLowerCase()}, so the 3.8% surtax from Form 8960 applies to part of the gain. This
              treats your other income as your modified AGI.
            </p>
          </div>
        )}

        <div className="result-note">
          <span>ⓘ</span>
          <p>Federal tax only. Your state will usually add its own income tax on the gain.</p>
        </div>
      </section>
    </div>
  );
}

function NumberField({ label, value, setValue, hint }: { label: string; value: number; setValue: (v: number) => void; hint?: string }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <div className="money-input">
        <span>$</span>
        <input id={id} type="number" min="0" step="1000" value={value} onChange={e => setValue(Number(e.target.value))} />
      </div>
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default withEmbed(CapitalGainSaleTaxCalculator);
