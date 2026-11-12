"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import { capitalGains, money, statusByKey, type FilingStatusKey } from "../lib/qualifiedDividends";
import { SENIOR_DEDUCTION, standardDeduction } from "../lib/taxYear2026";

function StandardDeductionCalculator() {
  const [statusKey, setStatusKey] = useState<FilingStatusKey>("single");
  const [you65, setYou65] = useState(false);
  const [youBlind, setYouBlind] = useState(false);
  const [spouse65, setSpouse65] = useState(false);
  const [spouseBlind, setSpouseBlind] = useState(false);
  const [dependent, setDependent] = useState(false);
  const [earned, setEarned] = useState(5000);
  const [itemized, setItemized] = useState(0);
  const statusId = useId();

  const status = statusByKey[statusKey];
  const joint = statusKey === "married";

  const r = useMemo(() => {
    const boxes = [you65, youBlind, joint && spouse65, joint && spouseBlind].filter(Boolean).length;
    const sd = standardDeduction({ status, boxes, dependent, earnedIncome: earned });
    const seniors = [you65, joint && spouse65].filter(Boolean).length;
    return { ...sd, boxes, seniors, itemizeWins: itemized > sd.total };
  }, [status, you65, youBlind, spouse65, spouseBlind, joint, dependent, earned, itemized]);

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Your situation on Dec 31, {capitalGains.year}</p>
            <p>Results update instantly.</p>
          </div>
        </div>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select id={statusId} value={statusKey} onChange={e => setStatusKey(e.target.value as FilingStatusKey)}>
            {capitalGains.filingStatuses.map(s => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
          <small>Married filing jointly also covers a qualifying surviving spouse.</small>
        </label>

        <Check label="I am 65 or older" checked={you65} onChange={setYou65} />
        <Check label="I am blind" checked={youBlind} onChange={setYouBlind} />
        {joint && (
          <>
            <Check label="My spouse is 65 or older" checked={spouse65} onChange={setSpouse65} />
            <Check label="My spouse is blind" checked={spouseBlind} onChange={setSpouseBlind} />
          </>
        )}
        <Check label="Someone can claim me as a dependent" checked={dependent} onChange={setDependent} />
        {dependent && <NumberField label="Your earned income (wages, tips)" value={earned} setValue={setEarned} />}
        <NumberField label="Itemized deductions, if you know them (optional)" value={itemized} setValue={setItemized} />
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">Your {capitalGains.year} standard deduction</p>
            <p>{status.label}</p>
          </div>
        </div>

        <div className="net-amount">
          <span>STANDARD DEDUCTION</span>
          <strong>{money(r.total)}</strong>
          <small>
            {itemized > 0
              ? r.itemizeWins
                ? `Itemizing deducts ${money(itemized - r.total)} more — itemize instead`
                : `${money(r.total - itemized)} more than your itemized deductions`
              : `Subtracted from AGI to get taxable income`}
          </small>
        </div>

        <div className="breakdown">
          <div><span>{dependent ? "Dependent standard deduction" : "Basic standard deduction"}</span><b>{money(r.base)}</b></div>
          <div><span>Additional for age or blindness ({r.boxes} × {money(r.perBox)})</span><b>{money(r.additional)}</b></div>
          <div><span>Total standard deduction</span><b>{money(r.total)}</b></div>
          {itemized > 0 && <div><span>Your itemized deductions</span><b>{money(itemized)}</b></div>}
          {itemized > 0 && <div><span>Better choice</span><b>{r.itemizeWins ? "Itemize" : "Standard"}</b></div>}
        </div>

        {r.seniors > 0 && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>
              You may also claim the separate senior deduction of {money(SENIOR_DEDUCTION.amount)} per person 65 or
              older ({money(SENIOR_DEDUCTION.amount * r.seniors)} here), whether or not you itemize. It phases out
              above modified AGI of {money(SENIOR_DEDUCTION.phaseOutSingle)} ({money(SENIOR_DEDUCTION.phaseOutJoint)}{" "}
              joint) and is not included above.
              {statusKey === "separate" && " Married couples must file jointly to claim it."}
            </p>
          </div>
        )}

        {statusKey === "separate" && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>If your spouse itemizes on a separate return, you must itemize too; your standard deduction is $0.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="field checkbox-field">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
    </label>
  );
}

function NumberField({ label, value, setValue }: { label: string; value: number; setValue: (v: number) => void }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <div className="money-input">
        <span>$</span>
        <input id={id} type="number" min="0" step="100" value={value} onChange={e => setValue(Number(e.target.value))} />
      </div>
    </label>
  );
}

export default withEmbed(StandardDeductionCalculator);
